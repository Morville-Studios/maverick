-- MesenCE 2.2.1 --testRunner trace for the exact ROM in README.md.
-- --enableStdout forwards emu.log output; no ROM material is written by Lua.
local frame = 0
local lastState = -1
local fightStart = nil
local mem = emu.memType.nesDebug
local dataFolder = emu.getScriptDataFolder()
local trace = io and dataFolder ~= '' and io.open(dataFolder .. '/trace.txt', 'w')
local events = io and dataFolder ~= '' and io.open(dataFolder .. '/events.txt', 'w')
local bonus = io and dataFolder ~= '' and io.open(dataFolder .. '/bonus.txt', 'w')
local scenario = os and os.getenv('KUNGFU_SCENARIO') or 'baseline'
local function byte(address) return emu.read(address, mem) end
local function snapshot()
  return string.format(
    'frame=%d state=%d sub=%d timer=%d mode=%d status=%02X lives=%d round=%d opp=%d phase=%d loop=%d pause=%d px=%d py=%d ppose=%d pact=%02X ptimer=%d pdamage=%d ox=%d odamage=%d oaction=%d move=%02X band=%d gate=%d tick=%d score1=%02X%02X%02X score2=%02X%02X%02X high=%02X%02X%02X',
    frame, byte(0x00), byte(0x01), byte(0x02), byte(0x50), byte(0x03), byte(0x60), byte(0x61), byte(0x68), byte(0x64), byte(0xF8), byte(0x0E),
    byte(0xBB), byte(0xBA), byte(0xB6), byte(0x9A), byte(0xB5), byte(0xDB), byte(0xCB), byte(0xDC), byte(0xCE), byte(0xC3), byte(0xD6), byte(0xDD), byte(0x09), byte(0x5C), byte(0x5B), byte(0x5A), byte(0x5F), byte(0x5E), byte(0x5D), byte(0x59), byte(0x58), byte(0x57))
end
emu.addEventCallback(function()
  frame = frame + 1
  local state = byte(0x00)
  if state == 5 and lastState ~= 5 then fightStart = frame end
  if scenario == 'forced-first-win' and frame == 480 then
    emu.write(0xDC, 8, emu.memType.nesInternalRam)
  end
  if scenario == 'forced-roster' and state == 5 and lastState ~= 5 and byte(0x64) == 0 then
    emu.write(0xBB, 144, emu.memType.nesInternalRam)
    emu.write(0xDC, 8, emu.memType.nesInternalRam)
  end
  if state ~= lastState or frame % (state == 5 and 5 or 20) == 0 then
    local line = snapshot()
    emu.log(line)
    if trace then trace:write(line, '\n'); trace:flush() end
    lastState = state
  end
  if bonus and byte(0x64) == 1 and frame % 10 == 0 then
    bonus:write(string.format('frame=%d b8=%02X sixA=%d sixB=%d timer=%d seq=%d lock=%d count=%02X score=%02X%02X%02X\n',
      frame, byte(0xB8), byte(0x6A), byte(0x6B), byte(0x7D), byte(0x9C), byte(0xAF), byte(0xB1), byte(0x5F), byte(0x5E), byte(0x5D)))
  end
  if io and (frame == 100 or frame == 350 or frame == 500 or frame == 800 or (fightStart and frame == fightStart + 5) or (byte(0x64) == 1 and frame % 60 == 0)) then
    local shot = io.open(dataFolder .. '/frame-' .. frame .. '.png', 'wb')
    if shot then shot:write(emu.takeScreenshot()); shot:close() end
    local oam = io.open(dataFolder .. '/oam-' .. frame .. '.bin', 'wb')
    if oam then for i = 0, 255 do oam:write(string.char(emu.read(i, emu.memType.nesSpriteRam))) end; oam:close() end
    local palette = io.open(dataFolder .. '/palette-' .. frame .. '.bin', 'wb')
    if palette then for i = 0, 31 do palette:write(string.char(emu.read(i, emu.memType.nesPaletteRam))) end; palette:close() end
  end
  if frame >= 5700 then
    if trace then trace:close() end
    if events then events:close() end
    if bonus then bonus:close() end
    local cdl = emu.getCdlData(emu.memType.nesPrgRom)
    if io and cdl then
      local out = io.open(dataFolder .. '/prg.cdl', 'wb')
      if out then for i = 0, #cdl do out:write(string.char(cdl[i])) end; out:close() end
    end
    emu.stop(0)
  end
end, emu.eventType.endFrame)
emu.addMemoryCallback(function(address, value)
  if events then
    local state = emu.getCpuState()
    events:write(string.format('frame=%d audioEvent=%02X pc=%04X\n', frame, state.a or 0, state.pc or 0))
  end
end, emu.callbackType.exec, 0xCE45)
emu.addMemoryCallback(function(address, value)
  if events then
    events:write(string.format('frame=%d scoreAdd=%02X status=%02X score1=%02X%02X%02X score2=%02X%02X%02X\n',
      frame, byte(0x8A), byte(0x03), byte(0x5C), byte(0x5B), byte(0x5A), byte(0x5F), byte(0x5E), byte(0x5D)))
  end
end, emu.callbackType.exec, 0xC735)
emu.addEventCallback(function()
  emu.setInput({ start = frame >= 120 and frame < 123, select = scenario == 'level-two' and frame >= 80 and frame < 83,
    a = scenario == 'forced-roster' and frame > 326 and frame % 25 < 4 or frame >= 450 and frame < 700 and frame % 30 < 4,
    b = scenario ~= 'forced-roster' and frame >= 700 and frame < 1400 and frame % 27 < 4,
    up = frame >= 530 and frame < 800 and frame % 90 < 3,
    down = false, left = false,
    right = scenario ~= 'forced-roster' and frame >= 380 and frame < 460 }, 0, 0)
end, emu.eventType.inputPolled)
