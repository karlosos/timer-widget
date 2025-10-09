# Timer Widget PWA

## Design docs

- Timer has a three distinct functions:
  1. Regular clock display
  2. Timer
  3. Stopwatch
- Countdown and stopwatch are started from the same mode.
- When the timer is set to 00:00:00 then after clicking "ST/SP" button it will start the stopwatch.
- When the timer is set to a different value using "1H", "5M", "1M" and "5S" buttons then after clicking "ST/SP" button it will start the countdown.
- Every half a second there is a blinking indication. It will be arrow down for a countdown and arrow up for the stopwatch.
- When the countdown reaches 00:00:00 it will start the stopwatch. The stopwatch will be blinking (entire clock). For one minute there will be alarm sound or until the user clicks "ST/SP" button.

## TODO:

- [ ] Open Graph Image
- [ ] Landing Page
- [ ] Domain (timer.dzialowski.eu)
- [ ] "Custom" button functionality
- [ ] Add minimize and close buttons
- [ ] Add "!" to `useCountdown` padding
- [ ] When countdown finished then it should display "00:00:00".
- [ ] Debug why sometimes timer starts quickly to 00:04:59 and sometimes after some time
- [ ] Test countdown hook
  - blinking indicator (every half second, true on pause)
- [ ] Adjust stopwatch hooks
- [ ] Test stopwatch hooks
- [ ] Proper handling of the countdown reaching 00:00:00

- [ ] Display stats on the bottom (average session)

## Done:

- [x] Icon
- [x] Configure circles (sessions) ● ● ● ◌ ◌ like I do in my bujo - store the log in localStorage
- [x] Fix dev script for electron (should rebuild dist-electron/main.js)
- [x] Fix window height/width on Electron
- [x] Add shadows to LCD display
- [x] Fix typescript in Electron
- [x] Electron app with transparent window
- [x] Countdown not working when switched to clock and back again
- [x] Upward blinker arrow when stopwatch
- [x] Connect other buttons like "1H", "5M", "1M", "5S" to the timer
- [x] Switch to "stopwatch" on long "ST/SP" hold (2 second hold)
- [x] Always display (blinking indication) when countdown are paused so the user knows if we are counting up or down.
- [x] Add button stories
