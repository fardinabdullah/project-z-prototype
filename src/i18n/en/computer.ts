export const computer = {
  'computer.title': 'From key to screen',
  'computer.nav': 'Computer',
  'computer.summary':
    'What happens inside a computer between pressing a key and seeing the letter? Type a key and follow it through, one step at a time.',
  'computer.diagramLabel':
    'Diagram of the computer parts a keypress travels through: keyboard, USB controller, processor, memory, graphics processor and monitor. The current step is highlighted.',
  'computer.prompt': 'Type a letter or digit on your keyboard, or tap one below.',
  'computer.keyboardLabel': 'On-screen keyboard',
  'computer.shift': 'Shift',
  'computer.space': 'Space',
  'computer.back': 'Back',
  'computer.next': 'Next',
  'computer.play': 'Play',
  'computer.pause': 'Pause',
  'computer.real': 'Real speed',
  'computer.stepOf': 'Step {n} of {total}',
  'computer.timeline': 'Where the time goes',
  'computer.timelineLabel': 'Timeline of the keypress. Each part is as wide as the time it takes; tap one to open that step.',
  'computer.total': 'Key to light: about {ms} ms',
  'computer.stepMs': 'This step: about {time} ms',
  'computer.stepUs': 'This step: about {time} µs',
  'computer.realDone':
    'That was real speed: {ms} ms from key to light. An eye blink takes about ten times longer.',
  'computer.example': 'example addresses',
  'computer.yes': 'yes',
  'computer.no': 'no',

  'computer.node.keyboard': 'Keyboard',
  'computer.node.usb': 'USB controller',
  'computer.node.cpu': 'Processor (CPU)',
  'computer.node.ram': 'Memory (RAM)',
  'computer.node.gpu': 'Graphics (GPU)',
  'computer.node.monitor': 'Monitor',
  'computer.role.keyboard': 'input device',
  'computer.role.usb': 'port',
  'computer.role.cpu': 'processing',
  'computer.role.ram': 'main memory',
  'computer.role.gpu': 'draws the picture',
  'computer.role.monitor': 'output device',

  'computer.stage.press.title': 'The key closes a circuit',
  'computer.stage.press.body':
    'Under the key, two metal contacts touch and the voltage on a wire drops from high to low. The contacts bounce for a few milliseconds, so the keyboard waits until the signal stays steady. This is called debouncing.',
  'computer.stage.scan.title': 'Finding which key',
  'computer.stage.scan.body':
    'The keys are wired in a grid of rows and columns. A tiny processor inside the keyboard powers one row at a time and checks which column answers. Here the key sits at row {row}, column {col}.',
  'computer.stage.code.title': 'The key becomes a number',
  'computer.stage.code.body':
    'The USB standard gives every key a number. This key is {dec}: {hex} in hexadecimal, {bin} in binary. The keyboard packs it into an 8-byte message called a report.',
  'computer.stage.code.shift': 'Shift is held, so the first byte is 00000010.',
  'computer.stage.usb.title': 'Down the cable',
  'computer.stage.usb.body':
    'The computer asks the keyboard "anything new?" every 8 ms, 125 times a second. When it asks, the report travels down the USB cable one bit at a time. Two wires carry opposite voltages, D+ and D−, so electrical noise cancels out.',
  'computer.stage.usb.note':
    'This shows the key byte. Real USB also re-codes the bits so that both ends keep the same timing.',
  'computer.stage.dma.title': 'Into memory',
  'computer.stage.dma.body':
    'The USB controller writes the 8 bytes straight into RAM, without asking the processor to copy them. This is direct memory access (DMA). Every byte in memory has its own address.',
  'computer.stage.interrupt.title': 'Interrupting the processor',
  'computer.stage.interrupt.body':
    'The controller sends the processor an interrupt. The processor pauses its work, runs the keyboard driver for a few microseconds, then carries on. It does billions of steps each second, so nobody notices the pause.',
  'computer.cpu.before': 'other programs',
  'computer.cpu.irq': 'interrupt',
  'computer.cpu.driver': 'keyboard driver',
  'computer.cpu.after': 'carries on',
  'computer.stage.os.title': 'Number to letter',
  'computer.stage.os.body':
    'The operating system reads the report. Using the keyboard layout and the Shift key, it turns key {hex} into the character "{char}". Every character has a Unicode number; this one is {unicode}.',
  'computer.stage.os.bangla':
    'With a Bangla keyboard layout, the same key number can give a Bangla letter. "ক" is U+0995 and takes 3 bytes: E0 A6 95.',
  'computer.os.key': 'Key number',
  'computer.os.shift': 'Shift',
  'computer.os.char': 'Character',
  'computer.os.unicode': 'Unicode',
  'computer.os.binary': 'Binary',
  'computer.stage.app.title': 'The program stores it',
  'computer.stage.app.body':
    'The operating system hands the character to the program you are typing in. The program adds its bytes to the text it keeps in memory, then asks for the screen to be redrawn.',
  'computer.stage.render.title': 'Drawing the letter',
  'computer.stage.render.body':
    'A font stores each letter as outlines. The processor and graphics processor fill the outline into a grid of pixels: here {lit} of {total} squares are lit. Each pixel on screen is kept as 3 bytes, for red, green and blue.',
  'computer.stage.display.title': 'Out to the monitor',
  'computer.stage.display.body':
    'Sixty times a second, the graphics processor sends the whole picture down the HDMI cable, row by row from the top. A 1920 × 1080 screen is about 6 million bytes each time. The new letter waits for the next picture, on average about 8 ms.',
  'computer.stage.screen.title': 'Light reaches your eye',
  'computer.stage.screen.body':
    'In each pixel, liquid crystals turn to let more or less of the backlight through red, green and blue filters. They take a few milliseconds to turn. Then you see the letter, about {ms} ms after you pressed the key.',
} as const;
