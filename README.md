# AR Glasses 3DoF Multi-Screen Spatial Viewer

**Version 5.16 · Windows · Experimental open-source project**

This README is outdated.

**Tested on Windows 11 with Rokid Max. Likely to work with Rokid Max 2 and Rokid Air.**


<p align="center">
  <img src="Triple-Blue-Screen-Display.jpg"
       alt="Triple-screen spatial display"
       width="100%">
</p>

A head-tracked desktop viewer for AR glasses, based on [Spidgets 3DoF](https://github.com/3rl-io/spidgets-3dof). Mirror a Windows desktop, application window or browser tab onto up to three virtual screens arranged around you. Turn your head to view adjacent screens while the virtual panels remain anchored by three-degree-of-freedom (3DoF) rotational tracking.

Designed for desktop productivity, web browsing and movies. A separate desktop control page allows you to manage screen sharing and tracking without having to find controls inside the glasses.

## Features

- Independently selectable left, center and right spatial screens.
- Share an entire physical or virtual monitor, individual application window or browser tab per panel.
- Separate dark-themed desktop controller and compact, hideable viewer HUD.
- Adjustable screen size, zoom percentage, recentering, independent pitch/roll tracking and side-screen leveling.
- Global Windows keyboard shortcuts, including numeric keypad zoom controls.
- Manual gyroscope recovery and optional automatic recovery if tracking data stops arriving.
- In-app yaw drift calibration with countdown and stationary-glasses instructions.
- No virtual display driver required for basic mirroring or multiple application captures.
- Browser-native fullscreen using F11, which avoids the fullscreen interruption observed with webpage fullscreen when changing sources.

## Requirements and compatibility

- Windows 10 or 11 (developed and tested on Windows 11 with the original Rokid Max; other systems and headset models have not been verified with this fork).
- AR glasses compatible with the upstream Spidgets Windows tracking driver, connected to a USB-C port supporting DisplayPort video and USB data. See the [upstream compatibility table](https://github.com/3rl-io/spidgets-3dof#compatibility) for the underlying driver, not a guarantee of compatibility with this application.
- Chrome or Edge recommended, with screen-sharing permission and popups allowed for `http://localhost:8000`.
- Windows PowerShell for the launcher, global hotkeys and sensor recovery helper.
- Optional: additional physical monitors or [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver) for additional independent, mouse-controllable desktops.

No Node.js or compiler installation should be needed when using the original bundled Windows executables. This fork's Windows-specific launcher and hotkey helper have not been ported to macOS, Linux, Android or iOS.

## Installation

1. Download and extract the **complete repository** (Code → Download ZIP). Do not run the application from inside the ZIP archive.
2. Keep the original `bin` and `webroot` directories intact. The launcher should be in the same folder as both directories.
3. Connect the glasses. For first-time calibration, take them off and place them upright on a stable, flat surface. Keep them plugged in and completely still until the calibration finishes.
4. In Windows, press **Win + P** and choose **Extend**, not Duplicate. In Settings → System → Display, arrange the monitors in the order you want. For a first-generation Rokid Max, start with 1920 × 1080 at 100% scaling for captured desktops and the glasses to improve clarity. Other resolutions can work but may be resampled.
5. Run `AR Glasses 3DoF Multi-Screen Spatial Viewer.bat`. The launcher starts the local Spidgets server and PowerShell helper and opens the control page.
6. If the control page does not open, visit <http://localhost:8000/control.html> in Chrome or Edge. Keep the server and hotkey console windows running.

### Manual startup (if needed)

From the application's root directory, run the following in PowerShell:

```powershell
.\bin\ar-server.exe
```

In a separate terminal in the same directory, start the helper:

```powershell
.\webroot\Start-Hotkeys.cmd
```

Then open <http://localhost:8000/control.html>. The helper uses a process-specific PowerShell execution policy override; review the scripts before running them. Administrator privileges are not normally required for the viewer itself.

## Daily use

1. On the control page, click **Open spatial viewer**. Allow the popup if your browser blocks it.
2. With the viewer selected, press **Win + Shift + Left Arrow** or **Win + Shift + Right Arrow** until the viewer moves to the AR glasses.
3. Press **F11** with the viewer selected to enter browser fullscreen. Press F11 again to exit. Do not use webpage fullscreen for this workflow.
4. Return to the desktop controller on your normal monitor. Enable any combination of left, center and right screens, then choose **Share** for each panel.
5. For a mouse-controllable desktop, choose **Entire Screen** and select the original monitor you want to mirror. Do not share the glasses' own viewer display, which can create a recursive image.
6. Look straight ahead and press **Ctrl + Alt + C** to recenter. Adjust zoom and tracking as desired. Use **Ctrl + Alt + H** to hide or restore the HUD.
7. Keep the control window open (minimized is fine). Do not refresh or close either browser window while sharing if you want to retain the active captures.

You can also click a screen name in the viewer HUD to share it, change its source, stop sharing, or remove the panel. Canceling a change should retain the current capture. Use the desktop control page if you find the HUD difficult to operate. If bringing the controller forward is blocked by the browser, use Alt + Tab.

## Multiple screens and mouse interaction

| Configuration | What you can do |
| --- | --- |
| One desktop monitor + glasses | Mirror the desktop and control it normally. Additional panels can show separate application windows or tabs. |
| Multiple physical monitors + glasses | Capture each monitor independently and move the mouse between the original desktops. |
| Virtual Display Driver + glasses | Create additional Windows display surfaces and capture them as independent panels. |
| Individual window or tab capture | View its content spatially; interact with the original application on Windows, not the captured image. |

**Keep your mouse on the original desktop being mirrored**, rather than moving it onto the AR viewer output. Entire-screen capture normally includes the Windows pointer. Move application windows between monitors using **Win + Shift + Left/Right Arrow**. The viewer does not inject mouse clicks into captured windows or create additional Windows desktops by itself.

The headset has a limited field of view. Turn your head to see side panels; all three panels need not fit within the view at once. Enable **Level side screens** to counteract head tilt when looking toward the left or right panel.

## Keyboard shortcuts

Global shortcuts require the Windows hotkey helper. Viewer-only shortcuts work when the viewer has keyboard focus. Enable Num Lock for numeric keypad 0.

| Action | Global Windows shortcut | Viewer-only shortcut |
| --- | --- | --- |
| Recenter | Ctrl + Alt + C | C |
| Show/hide HUD | Ctrl + Alt + H | H |
| Zoom in | Ctrl + Alt + NumPad + (or =) | NumPad + or = |
| Zoom out | Ctrl + Alt + NumPad − (or −) | NumPad − or − |
| Reset zoom to 100% | Ctrl + Alt + NumPad 0 (or 0) | NumPad 0 or 0 |
| Toggle pitch tracking | Ctrl + Alt + P | P |
| Toggle roll tracking | Ctrl + Alt + R | R |
| Toggle left screen | Ctrl + Alt + 1 | 1 |
| Toggle center screen | Ctrl + Alt + 2 | 2 |
| Toggle right screen | Ctrl + Alt + 3 | 3 |
| Restart gyroscope | Ctrl + Alt + G | G |
| Browser fullscreen | — | F11 |

Level side screens and calibration are available through the controls, without a dedicated keyboard shortcut. A global shortcut may be unavailable if another Windows application has registered it.

## Calibration and tracking recovery

### Calibrate glasses

Use the calibration button on the desktop control page when a stationary view gradually drifts left or right.

1. Take the glasses off and set them down upright on a stable, flat surface. Leave them connected and completely motionless.
2. Click **Calibrate glasses (60 seconds)** and confirm that the glasses are stationary.
3. Wait for the server's completion message. Tracking intentionally pauses during calibration. Do not move, unplug or restart the glasses or server during this period.
4. Put the glasses back on, look straight ahead and recenter.

### Recover frozen tracking

- Try **Restart gyroscope** in the control page or HUD, or use **Ctrl + Alt + G**. The helper is designed to restart only the sensor process, preserving the current capture sessions and viewer settings.
- Automatic recovery is optional and disabled by default. It detects missing tracking packets, not necessarily a sensor that continues sending frozen values.
- If the tracking server is disconnected, check its console. If it has stopped, rerun the launcher while leaving the viewer and controller open. The viewer attempts to reconnect. Do not refresh either browser window unless you are prepared to select sharing sources again.
- If necessary, reconnect the glasses as a last resort; Windows may rearrange monitors after disconnection.

## Known limitations and troubleshooting

- **Fullscreen exits when sharing:** use F11 browser fullscreen, not the JavaScript fullscreen API. Version 5.10 removes the problematic HUD fullscreen button.
- **Netflix or other protected video is black:** DRM or protected rendering may prevent browser capture. Playback directly on the glasses outside the viewer may be an alternative, without spatial stabilization.
- **Missing mouse pointer:** select Entire Screen instead of an individual window, and keep the mouse on the captured monitor. Browser and GPU behavior can vary.
- **Audio echo:** capture audio is disabled; use normal Windows audio output, including the glasses if desired.
- **Sharing notification:** Chrome/Edge controls its own sharing banner and native source chooser. The viewer cannot hide or modify these security-related browser elements.
- **Image clarity:** match resolution and scaling where possible. Browser capture and the glasses' physical resolution limit effective sharpness.
- **Drift:** 3DoF tracks rotation, not translation or absolute room position; long-term anchoring is not guaranteed.
- **Startup error:** verify `bin/ar-server.exe`, `webroot/control.html` and `webroot/hotkeys.ps1` are present. Check the server and helper consoles and open the control URL manually if needed.
- **Tracking or calibration recovery:** these paths remain experimental; the Windows helper and live calibration have not been comprehensively hardware-tested.

## Architecture

This fork retains the original Spidgets motion-sensor executable, server, browser rendering engine and bundled vendor dependencies. Desktop content is obtained through the browser's `getDisplayMedia()` API and displayed in spatially arranged video panels. Captured video is rendered in the browser; this is not a remote desktop streaming service.

The Windows helper registers global shortcuts and exposes a local sensor-recovery interface on `127.0.0.1:8765`. The upstream server normally uses port 8000. Run the application on a trusted computer/network, do not forward these ports or expose them to the internet, and review the scripts and upstream binaries before running them.

Main fork-specific files:

```text
README.md
AR Glasses 3DoF Multi-Screen Spatial Viewer.bat
webroot/
  control.html
  index.html
  mirror.html
  Start-Hotkeys.cmd
  hotkeys.ps1
```

The remaining upstream files (including `LICENSE`, `bin/`, `ar-server.js`, `package.json`, and the original supporting files in `webroot/`) are needed and should be retained. Runtime files such as `drift` and `webroot/hotkeys-state.json` should not be committed.

## Version 5.10

- Browser-native F11 fullscreen guidance replaces the HUD fullscreen button.
- Retains the v5.8 in-page HUD sharing menu, v5.9 calibration controls, independent screen selection, dark desktop controls and tracking recovery.
- Experimental release: the core mirroring workflow and F11 behavior have been tested on an original Rokid Max; broader compatibility and recovery behavior require additional testing.

## Credits and license

Built on [Spidgets 3DoF](https://github.com/3rl-io/spidgets-3dof) by [3rl-io](https://github.com/3rl-io). Thanks to the upstream contributors for the AR headset integration, tracking server and spatial rendering engine. The desktop viewer modifications were developed with AI-assisted coding and user testing.

Distributed under the MIT license; see [LICENSE](LICENSE). Retain the original copyright and license notices and respect any separate licenses associated with bundled third-party code and binaries. This independent fork is not an official product of Rokid or the upstream project.
