# AR Glasses 3DoF Multi-Screen Spatial Viewer

**Version 5.21 · Windows · Experimental open-source project**

**Tested on Windows 11 with the original Rokid Max. Rokid Max 2 and Rokid Air may work but have not been verified with this fork.**

<p align="center">
  <img src="Triple-Blue-Screen-Display.jpg"
       alt="Triple-screen spatial display"
       width="100%">
</p>

A head-tracked desktop viewer for AR glasses, based on [Spidgets 3DoF](https://github.com/3rl-io/spidgets-3dof). Mirror a Windows desktop, application window or browser tab onto up to three virtual screens arranged around you. Turn your head to view adjacent screens while the virtual panels remain anchored by three-degree-of-freedom (3DoF) rotational tracking.

Designed for desktop productivity, web browsing and movies, including stereoscopic side-by-side (SBS) 3D movies. 

LIMITATION: 
Your mouse and keyboard will only be able to alter content on a screen if its active focused content on a real or virtual (using virtual display driver) mirrored screen. So if you mirror a tab from a browser etc, and that tab is not the focused browser tab on your real or virtual display, then you can only view the content, not alter it or scroll it, ect. If you need to work on content on multiple screens, each mirrored screen must be from a real or virtual display.

## Features

- Normal mode: independently selectable left, center and right spatial screens, including a single center screen.
- Dual and Triple modes: split one ultrawide Windows monitor or virtual screen into two or three adjacent spatial panels, with continuous mouse movement across the original desktop.
- 3D SBS Mode: watch Full SBS and Half SBS videos on a single head-tracked stereoscopic screen, with a HUD and mouse pointer duplicated for both eyes.
- Share an entire physical or virtual monitor, individual application window or browser tab per panel.
- Separate desktop controller; settings appear after opening the viewer. Compact, hideable viewer HUD.
- Adjustable screen size, 30–400% zoom, recentering, independent pitch/roll tracking.
- Global Windows keyboard shortcuts, including numeric keypad zoom controls.
- Gyroscope recovery if tracking data stops arriving, and a separate Restart Spatial Server button.
- In-app yaw drift calibration.
- No virtual display driver required for basic mirroring or multiple application captures.

## Requirements and compatibility

- Windows 10 or 11 (developed and tested on Windows 11 with the original Rokid Max; other systems and headset models have not been verified with this fork).
- AR glasses compatible with the upstream Spidgets Windows tracking driver, connected to a USB-C port supporting DisplayPort video and USB data. See the [upstream compatibility table](https://github.com/3rl-io/spidgets-3dof#compatibility) for the underlying driver, not a guarantee of compatibility with this application.
- Chrome or Edge recommended, with screen-sharing permission and popups allowed for `http://localhost:8000`.
- Windows PowerShell for the launcher, global hotkeys and sensor recovery helper.
- Optional for Normal mode: additional physical monitors or [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver) for additional independent, mouse-controllable desktops. Dual and Triple modes require an ultrawide source display at 3840 × 1080 or 5760 × 1080 respectively; Virtual Display Driver is the intended way to create it.

## Installation

1. Download and extract the **complete repository** (Code → Download ZIP). Do not run the application from inside the ZIP archive.
2. Connect the glasses. For first-time calibration, take them off and place them upright on a stable, flat surface. Keep them plugged in and completely still until the calibration finishes.
3. In Windows, press **Win + P** and choose **Extend**, not Duplicate. In Settings → System → Display, arrange the monitors in the order you want. For a first-generation Rokid Max, start with 1920 × 1080 at 100% scaling for captured desktops and the glasses to improve clarity. Other resolutions can work but may be pixelated. For Dual or Triple, set the **source** display to the corresponding ultrawide resolution at 100% scaling; leave the glasses at 1920 × 1080 for desktop viewing.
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

1. On the control page, click **Open spatial viewer**. Allow the popup if your browser blocks it. The remaining control-page settings appear once the viewer opens.
2. With the viewer selected, press **Win + Shift + Left Arrow** or **Win + Shift + Right Arrow** until the viewer moves to the AR glasses.
3. Press **F11** with the viewer selected to enter browser fullscreen. Press F11 again to exit. Do not use webpage fullscreen for this workflow.
4. Return to the desktop controller on your normal monitor and choose **Spatial Mode**. In Normal, enable the desired panels and click **Share** for each. In Dual or Triple, click **Share ultrawide desktop** once (see below). In 3D SBS Mode, select SBS Full or SBS Half and click **Share SBS source**.
5. For a mouse-controllable desktop, choose **Entire Screen** and select the original monitor you want to mirror. Do not share the glasses' own viewer display, which can create a recursive image.
6. Look straight ahead and press **Ctrl + Alt + C** to recenter. Adjust zoom and tracking as desired. Use **Ctrl + Alt + H** to hide or restore the HUD.
7. Keep the control window open (minimized is fine). Do not refresh or close either browser window while sharing if you want to retain the active captures.

In Normal mode, you can also click a screen name in the viewer HUD to share it, change its source, stop sharing, or remove the panel. In Dual or Triple, the HUD provides a shared ultrawide source instead. Canceling a change should retain the current capture. Use the desktop control page if you find the HUD difficult to operate. If bringing the controller forward is blocked by the browser, use Alt + Tab.

## Spatial modes

| Mode | Visible panels | Recommended source resolution | Capture sessions |
| --- | --- | --- | --- |
| Normal | Any combination of left, center and right | 1920 × 1080 per desktop | One per shared panel |
| Dual Left (default Dual) | Left + center | 3840 × 1080 | One |
| Dual Right (HUD only) | Center + right | 3840 × 1080 | One |
| Triple | Left + center + right | 5760 × 1080 | One |
| SBS Full | Single stereoscopic center screen | Full SBS (e.g. 3840 × 1080) | One |
| SBS Half | Single stereoscopic center screen | Half SBS (e.g. 1920 × 1080) | One |

### Normal mode

No virtual display driver is needed to mirror the main Windows desktop or capture separate applications or browser tabs. Select the panels under **Normal Mode Screen Layout** and choose a source for each enabled panel. Turning off a panel stops its capture. Individual panel keyboard shortcuts are available only in Normal mode.

### Dual and Triple ultrawide setup

1. Install or enable [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver) if you do not already have an appropriate ultrawide source monitor. Configure the driver to expose the required resolution if it is not already listed.
2. In Windows Settings → System → Display, select the ultrawide source display and set its resolution to **3840 × 1080** for Dual or **5760 × 1080** for Triple, with 100% scaling. Keep Windows in Extend mode and the glasses on a separate output. See directions below to create custom resolutions in virtual display driver.
3. Arrange applications in two or three equal-width zones on the source desktop. Windows Snap or a window-layout utility can help; the viewer does not arrange these applications automatically.
4. Select **Dual** or **Triple** on the desktop control page and click **Share ultrawide desktop**. Choose **Entire Screen**, then select the ultrawide source, not the glasses. Check the reported capture resolution and per-panel dimensions. A browser may provide a lower resolution than requested.
5. In the viewer HUD, select **Dual Left** or **Dual Right** to move the same two desktop halves to the left/center or center/right positions without stopping sharing. The desktop control page continues to show a single Dual button. Switching between Normal, Dual and Triple stops existing captures; choose the source again.
6. Keep the mouse on the original ultrawide desktop. The pointer and application windows can move across the source's full width without needing separate Windows monitors for each spatial panel.

Each panel uses the same distance, size and inward-facing geometry as Normal mode at the same zoom. The center panel faces straight ahead. Ultrawide frames are divided into equal sections using canvas rendering at the captured pixel dimensions. With the target resolution, each section is 1920 × 1080; a lower or differently proportioned capture may look less sharp or have borders. The layout adjusts spacing with zoom, but the glasses' field of view and perspective still limit visibility.

### Virtual Display Driver Ultrawide Custom Resolutions

1. Add a custom resolution to Virtual Display Driver
For version, 25.7.23, the default configuration file is:
C:\VirtualDisplayDriver\vdd_settings.xml

The driver allows you to manually add resolutions and refresh rates through this XML file. 

1. Make a backup of vdd_settings.xml.
2. Open the file in Notepad as administrator.
3. Find the <resolutions> section.
4. Add the following immediately before the closing </resolutions> tag:

```xml
<resolution>
    <width>3840</width>
    <height>1080</height>
    <refresh_rate>60</refresh_rate>
</resolution>
<resolution>
    <width>5760</width>
    <height>1080</height>
    <refresh_rate>60</refresh_rate>
</resolution>
```

### 3D SBS Mode

For watching stereoscopic side-by-side movies with 3DoF tracking. A separate physical or virtual source display is recommended.

1. Put the Rokid Max into full 3D mode (3840 × 1080) and keep Windows in Extend mode.
2. Play the movie on a separate monitor. Open the spatial viewer, move it to the glasses and press F11 as described above.
3. Select **3D SBS Mode** on the desktop control page, then choose the source format:
   - **SBS Full:** two full-width eye images side by side.
   - **SBS Half:** two horizontally squeezed eye images side by side.
4. Click **Share SBS source** and select the movie player window, browser tab or separate source monitor. Do not share the glasses' own viewer display. Use fullscreen video without player controls when possible.
5. Look straight ahead and recenter. Adjust zoom to fit the video; the required zoom depends on the source. Roll starts Off when entering SBS mode; turn it On if needed. The previous Roll setting is restored when leaving SBS mode.
6. Hide the HUD before watching. Use the original player to control playback and audio.

The viewer HUD offers **SBS Full** and **SBS Half** as separate options. Switching between them retains the current capture. The HUD and its mouse pointer appear in both eyes. Switching between SBS and the desktop modes stops sharing; select the source again.

If the picture looks stretched or squeezed, try the other SBS format and check the source player's aspect ratio. For the best results, share a video playing on a separate monitor rather than the glasses themselves. Protected video may appear black. Stop watching if you experience eye strain. SBS mode is intended primarily for movies; interactive stereoscopic gaming has not been reliably verified.

## Multiple screens and mouse interaction

| Configuration | What you can do |
| --- | --- |
| One desktop monitor + glasses | Mirror the desktop and control it normally. Additional panels can show separate application windows or tabs. |
| Multiple physical monitors + glasses | Capture each monitor independently and move the mouse between the original desktops. |
| Virtual Display Driver + glasses | Create independent desktops in Normal mode, or one continuous ultrawide desktop in Dual/Triple. |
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

Zoom ranges from 30% to 400%; reset returns to 100%. The left/center/right toggle shortcuts apply only in Normal mode. Level side screens, calibration and Restart Spatial Server are available through the controls, without dedicated keyboard shortcuts. A global shortcut may be unavailable if another Windows application has registered it.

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
- If restarting the gyroscope does not help, click **Restart Spatial Server** on the desktop controller. This requires the updated Windows hotkey helper (v5.12 or later). It is designed to restart the local server and sensor process while leaving the browser windows and capture sessions open. Wait for the status message, then recenter when tracking returns.
- If the helper or server restart is unavailable, check the consoles and rerun the launcher if needed. Leave the browser windows open; the viewer attempts to reconnect. Do not refresh either browser window unless you are prepared to select sharing sources again. Do not restart during calibration.
- If necessary, reconnect the glasses as a last resort; Windows may rearrange monitors after disconnection.

## Known limitations and troubleshooting

- **Netflix or other protected video is black:** DRM or protected rendering may prevent browser capture. Playback directly on the glasses outside the viewer may be an alternative, without spatial stabilization.
- **Missing mouse pointer:** select Entire Screen instead of an individual window, and keep the mouse on the captured monitor.
- **Sharing notification:** Chrome/Edge controls its own sharing banner and native source chooser. The viewer cannot hide or modify these security-related browser elements.
- **Image clarity:** match resolution and scaling where possible. Browser capture and the glasses' physical resolution limit effective sharpness.
- **Ultrawide capture is blurry or squeezed:** check the actual capture dimensions displayed in the controller. Aim for 3840 × 1080 or 5760 × 1080. 
- **Performance:** multiple captured panels, large capture resolutions and canvas rendering may increase GPU/CPU use. Normal mode with one panel is the simplest capture configuration. Actual performance depends on the system and browser.
- **Drift:** 3DoF tracks rotation, not translation or absolute room position; long-term anchoring is not guaranteed.
- **Tracking or calibration recovery:** these paths remain experimental; the Windows helper and live calibration have not been comprehensively hardware-tested.

## Architecture

This fork retains the original Spidgets motion-sensor executable, server, browser rendering engine and bundled vendor dependencies. Desktop content is obtained through the browser's `getDisplayMedia()` API and displayed in spatially arranged video panels. Normal mode uses individual video streams; Dual and Triple reuse a single stream and draw each panel's slice into a canvas at the source pixel dimensions. The same spatial layout and tracking code is shared across modes. Capture and rendering happen locally in the browser; this is not a remote desktop streaming service.

The Windows helper registers global shortcuts and exposes a local sensor- and spatial-server-recovery interface on `127.0.0.1:8765`. The upstream server normally uses port 8000. Run the application on a trusted computer/network, do not forward these ports or expose them to the internet, and review the scripts and upstream binaries before running them.

## Credits and license

Built on [Spidgets 3DoF](https://github.com/3rl-io/spidgets-3dof) by [3rl-io](https://github.com/3rl-io). Thanks to the upstream contributors for the AR headset integration, tracking server and spatial rendering engine. The desktop viewer modifications were developed with AI-assisted coding and user testing.

Distributed under the MIT license; see [LICENSE](LICENSE). Retain the original copyright and license notices and respect any separate licenses associated with bundled third-party code and binaries. This independent fork is not an official product of Rokid or the upstream project.
