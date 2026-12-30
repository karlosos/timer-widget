<p align="center">
  <a href="https://kitchen-timer.dzialowski.eu"><img src="./docs/banner.png" alt="Timer Widget as a clock, as a 25-minute countdown and with its options open"></a>
</p>

<h1 align="center">Timer Widget</h1>

<p align="center">A kitchen timer for your Linux desktop: countdown, stopwatch and clock in one small window.</p>

<div align="center">

[![Try it in your browser](https://img.shields.io/badge/try_it-in_your_browser-d2460b?style=flat-square&logo=googlechrome&logoColor=white)](https://kitchen-timer.dzialowski.eu)
[![Download the Linux .deb](https://img.shields.io/badge/download-Linux_.deb-d2460b?style=flat-square&logo=debian&logoColor=white)](https://kitchen-timer.dzialowski.eu/download/deb)
[![Built with Blood](https://img.shields.io/badge/built_with-Blood-dc1f3a?style=flat-square)](https://blood-lang.org)
[![Site](https://github.com/karlosos/timer-widget/actions/workflows/site.yml/badge.svg?branch=master)](https://github.com/karlosos/timer-widget/actions/workflows/site.yml)

</div>

<p align="center">
  <a href="#download">Download</a> •
  <a href="#how-to-use-it">How to use it</a> •
  <a href="#sessions">Sessions</a> •
  <a href="#options">Options</a> •
  <a href="./DEVELOPMENT.md">Development</a>
</p>

## Download

Get the latest version from **[kitchen-timer.dzialowski.eu](https://kitchen-timer.dzialowski.eu/#downloads)**. You can also try the timer there without installing anything.

**Ubuntu, Debian and Mint:** download the `.deb`, open a terminal in your downloads folder and run:

```sh
sudo apt install ./timer-widget_*_amd64.deb
```

Then open **Timer Widget** from your applications menu. To remove it, run `sudo apt remove timer-widget`.

**Other distributions:** download the `.tar.gz`, unpack it and run the program inside:

```sh
tar -xzf timer-widget-*-linux-x86_64.tar.gz
./timer-widget-*/timer-widget
```

You need:

- a 64-bit Intel or AMD processor from about 2013 or newer
- Ubuntu 22.04, Debian 12 or another system with glibc 2.34 or newer
- X11, or Wayland with XWayland (most Wayland desktops include it)
- `pw-play`, `paplay` or `ffplay` for sound (most desktops have one)

## How to use it

| To | Do this |
| --- | --- |
| Count down | Add time with **1 H**, **5 M**, **1 M** and **5 S**, then press **ST/SP** |
| Count up | Press **ST/SP** at zero |
| Pause or continue | Press **ST/SP** |
| Start over | Press **RESET** |
| See the clock | Press **CUSTOM**, or hold **ST/SP** for a second. Do it again to go back |
| Silence the alarm | Press **ST/SP** |
| Move the window | Drag it by its body or display |

The small arrow above the seconds points down when counting down and up when counting up.

At zero the alarm rings for up to a minute and the stopwatch starts, so you can see how long ago the time ran out. Silencing the alarm doesn't stop the stopwatch.

## Sessions

Every countdown of 15 minutes or more that reaches zero fills a dot on the display: ● ● ● ◌ ◌. That makes it handy for Pomodoro: 25 minutes of work earns a dot, and a 5-minute break doesn't.

The empty dots are your goal for the day. The dots clear at midnight UTC. Press **?** at the top left of the timer for a reminder.

## Options

Press the button next to **?** to change them.

| Option | Choices | Default |
| --- | --- | --- |
| Count sessions | on or off | on |
| Shortest session | 1 to 60 minutes | 15 minutes |
| Dots per day | 1 to 10 | 5 |
| Sound | on or off | on |
| Volume | 10% to 100% | 100% |

Is the window too small? Start it from a terminal with a bigger scale. The default is `0.6`.

```sh
TIMER_SCALE=1 timer-widget
```

The app makes no network connections. It keeps two files on your computer:

- `~/.config/timer-widget/options.json`: your options
- `~/.local/share/timer-widget/sessions.json`: your finished sessions

## Development

The app and its website are written in [Blood](https://github.com/anomalyco/blood). [DEVELOPMENT.md](./DEVELOPMENT.md) explains how to build, test and release them.

## Thanks

- [DSEG](https://github.com/keshikan/DSEG) by Keshikan, the font on the display
- [Noto](https://fonts.google.com/noto) for the lettering on the buttons

Built by [@karlosos](https://www.dzialowski.eu/).
