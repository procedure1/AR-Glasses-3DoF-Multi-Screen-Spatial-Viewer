$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.IO;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading;
using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Text;
public static class RokidHotkeys {
 [StructLayout(LayoutKind.Sequential)] public struct MSG { public IntPtr hwnd; public uint message; public UIntPtr wParam; public IntPtr lParam; public uint time; public int x,y; public uint lPrivate; }
 [DllImport("user32.dll", SetLastError=true)] static extern bool RegisterHotKey(IntPtr h,int id,uint mod,uint vk);
 [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h,int id);
 [DllImport("user32.dll")] static extern bool PeekMessage(out MSG m,IntPtr h,uint min,uint max,uint remove);
 static readonly object recoveryLock=new object();
 static DateTime lastRestart=DateTime.MinValue;
 static string bin;
 static volatile string spatialStatus="idle";
 static bool spatialBusy=false;
 static string RestartSpatialServer() {
  lock(recoveryLock) {
   if(spatialBusy) return "busy";
   if(!File.Exists(Path.Combine(bin,"ar-server.exe"))||!File.Exists(Path.Combine(bin,"euler_60.exe"))) return "missing-server-files";
   spatialBusy=true; spatialStatus="restarting";
   Thread t=new Thread(RestartSpatialWorker);t.IsBackground=true;t.Start();return "accepted";
  }
 }
 static void StopMatching(string name,string exe) {
  foreach(Process p in Process.GetProcessesByName(name)) { using(p) {
   if(!Matches(p,exe)) continue;
   try { if(!p.HasExited){p.Kill();if(!p.WaitForExit(5000))throw new Exception(exe+" did not exit");} }
   catch(InvalidOperationException) { if(!p.HasExited)throw; }
  } }
 }
 static void RestartSpatialWorker() {
  try {
   // Stop the parent first so it cannot respawn euler_60 while we clean up its old process.
   StopMatching("ar-server","ar-server.exe");StopMatching("euler_60","euler_60.exe");
   spatialStatus="starting";
   var info=new ProcessStartInfo(Path.Combine(bin,"ar-server.exe"));
   info.WorkingDirectory=Path.GetDirectoryName(bin);info.UseShellExecute=true;
   using(Process p=Process.Start(info)) {
    if(p==null)throw new Exception("Server did not start");
    bool ok=false;
    for(int n=0;n<20;n++){
     if(p.HasExited)throw new Exception("Server exited with code "+p.ExitCode);
     try {var req=(HttpWebRequest)WebRequest.Create("http://localhost:8000/control.html");req.Proxy=null;req.Timeout=1000;req.ReadWriteTimeout=1000;using(var response=(HttpWebResponse)req.GetResponse()){ok=response.StatusCode==HttpStatusCode.OK;}}catch(WebException){}
     if(ok){Thread.Sleep(250);if(p.HasExited)throw new Exception("Server exited after startup");break;}
     Thread.Sleep(500);
    }
    if(!ok)throw new Exception("Local server did not respond");
   }
   spatialStatus="ready";Console.WriteLine("Spatial server restarted; browser windows were left open.");
  }catch(Exception e){spatialStatus="failed";Console.WriteLine("Spatial server restart failed: "+e.Message);}
  finally{lock(recoveryLock){spatialBusy=false;lastRestart=DateTime.UtcNow;}}
 }
 static bool Matches(Process p,string exe) {
  try { return String.Equals(Path.GetFullPath(p.MainModule.FileName),Path.Combine(bin,exe),StringComparison.OrdinalIgnoreCase); } catch { return false; }
 }
 static string Restart() {
  lock(recoveryLock) {
   if(spatialBusy) return "cooldown";
   if((DateTime.UtcNow-lastRestart).TotalSeconds<5) return "cooldown";
   bool server=false;
   foreach(Process p in Process.GetProcessesByName("ar-server")) { using(p) { if(Matches(p,"ar-server.exe")) server=true; } }
   if(!server) return "server-not-found";
   int count=0;
   foreach(Process p in Process.GetProcessesByName("euler_60")) { using(p) { if(Matches(p,"euler_60.exe")) { try { p.Kill(); count++; } catch(Exception e) { Console.WriteLine(e.Message); } } } }
   if(count==0) return "driver-not-found";
   lastRestart=DateTime.UtcNow; Console.WriteLine("Gyroscope restart requested; Spidgets will respawn its driver."); return "restarting";
  }
 }
 static void Reply(NetworkStream stream,int code,string body,string origin) {
  byte[] data=Encoding.UTF8.GetBytes(body);
  string headers="HTTP/1.1 "+code+" "+(code==200?"OK":code==204?"No Content":code==403?"Forbidden":"Bad Request")+"\r\nConnection: close\r\nCache-Control: no-store\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: "+data.Length+"\r\n";
  if(origin!=null) headers+="Access-Control-Allow-Origin: "+origin+"\r\nVary: Origin\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: X-Rokid-Recovery\r\nAccess-Control-Allow-Private-Network: true\r\n";
  byte[] h=Encoding.ASCII.GetBytes(headers+"\r\n"); stream.Write(h,0,h.Length); stream.Write(data,0,data.Length);
 }
 static void Handle(TcpClient client) {
  using(client) using(NetworkStream s=client.GetStream()) {
   s.ReadTimeout=1500; s.WriteTimeout=1500;
   // Small bounded HTTP header reader; no request body or arbitrary commands accepted.
   var bytes=new List<byte>();
   while(bytes.Count<8192) { int b=s.ReadByte(); if(b<0)return; bytes.Add((byte)b); int n=bytes.Count; if(n>=4&&bytes[n-4]==13&&bytes[n-3]==10&&bytes[n-2]==13&&bytes[n-1]==10)break; }
   string[] lines=Encoding.ASCII.GetString(bytes.ToArray()).Split(new[]{"\r\n"},StringSplitOptions.None);
   string[] req=lines[0].Split(' '); if(req.Length!=3){Reply(s,400,"bad-request",null);return;}
   var headers=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
   for(int i=1;i<lines.Length;i++){int colon=lines[i].IndexOf(':');if(colon>0)headers[lines[i].Substring(0,colon).Trim()]=lines[i].Substring(colon+1).Trim();}
   string origin,host,marker; headers.TryGetValue("Origin",out origin); headers.TryGetValue("Host",out host); headers.TryGetValue("X-Rokid-Recovery",out marker);
   if((origin!="http://localhost:8000"&&origin!="http://127.0.0.1:8000")||host!="127.0.0.1:8765"){Reply(s,403,"forbidden",null);return;}
   if(req[1]!="/restart"&&req[1]!="/health"&&req[1]!="/restart-server"&&req[1]!="/server-status"){Reply(s,400,"bad-path",origin);return;}
   if(req[0]=="OPTIONS"){Reply(s,204,"",origin);return;}
   if(marker!="1"){Reply(s,403,"forbidden",origin);return;}
   if(req[0]=="GET"&&req[1]=="/health"){Reply(s,200,"ready",origin);return;}
   if(req[0]=="POST"&&req[1]=="/restart"){Reply(s,200,Restart(),origin);return;}
   if(req[0]=="GET"&&req[1]=="/server-status"){Reply(s,200,spatialStatus,origin);return;}
   if(req[0]=="POST"&&req[1]=="/restart-server"){Reply(s,200,RestartSpatialServer(),origin);return;}
   Reply(s,400,"bad-method",origin);
  }
 }
 static void Serve() {
  TcpListener listener=null;
  try { listener=new TcpListener(IPAddress.Loopback,8765);listener.Start(); Console.WriteLine("Local gyroscope recovery ready on 127.0.0.1:8765."); while(true){TcpClient c=listener.AcceptTcpClient();try{Handle(c);}catch(Exception){c.Close();}} }
  catch(Exception e){Console.WriteLine("Recovery button unavailable: "+e.Message+". Ctrl+Alt+G still works.");}
  finally{if(listener!=null)listener.Stop();}
 }
 public static void Run(string path,string rootBin) {
 bin=Path.GetFullPath(rootBin); string session=Guid.NewGuid().ToString(); int seq=0; var events=new List<string>();
 string[] actions={"hide","plus","minus","reset","center","pitch","roll","plus","minus","reset","one","two","three","gyro"};
 uint[] keys={0x48,0xBB,0xBD,0x30,0x43,0x50,0x52,0x6B,0x6D,0x60,0x31,0x32,0x33,0x47};
 Action publish=()=>File.WriteAllText(path,"{\"session\":\""+session+"\",\"events\":["+String.Join(",",events.ToArray())+"]}");
 publish(); var thread=new Thread(Serve);thread.IsBackground=true;thread.Start();
 try {
 for(int i=0;i<keys.Length;i++) if(!RegisterHotKey(IntPtr.Zero,i+1,0x4003,keys[i])) Console.WriteLine("Could not register key: "+actions[i]+" ("+keys[i]+")");
 Console.WriteLine("AR Glasses global shortcuts active. Ctrl+Alt+G restarts gyroscope. Close this window to stop.");
 while(true){MSG m; while(PeekMessage(out m,IntPtr.Zero,0x312,0x312,1)){int i=(int)m.wParam.ToUInt32()-1;if(i>=0&&i<actions.Length){string action=actions[i];if(action=="gyro"){string result=Restart();Console.WriteLine("Gyroscope: "+result);action="gyroResult:"+result;}events.Add("{\"id\":"+(++seq)+",\"action\":\""+action+"\"}");if(events.Count>50)events.RemoveAt(0);publish();}}Thread.Sleep(30);}
 } finally {for(int i=0;i<keys.Length;i++)UnregisterHotKey(IntPtr.Zero,i+1);}
 }
}
'@
[RokidHotkeys]::Run((Join-Path $PSScriptRoot 'hotkeys-state.json'),(Join-Path (Split-Path $PSScriptRoot -Parent) 'bin'))
