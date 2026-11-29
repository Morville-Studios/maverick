-- MesenCE 2.2.1 headless pose capture for all 5 opponents (9 poses each).
local frame = 0
local lastState = -1
local mem = emu.memType.nesDebug
local ram = emu.memType.nesInternalRam
local dataFolder = 'D:/adoni/repos/game-reactor/examples/kungfu/.artifacts/poses'

local curOpp = 0
local curPose = 0
local captured = {}
local activeCapture = false
local waitFrames = 0

local function byte(addr) return emu.read(addr, mem) end

emu.addMemoryCallback(function()
  if not activeCapture then return end
  if byte(0x00) == 5 and byte(0x64) == 0 then
    emu.write(0xCE, curPose, ram)
    emu.write(0x71, 160, ram)
    emu.write(0xCA, 191, ram)
    emu.write(0x72, 0, ram)
    emu.write(0xBB, 48, ram)
  end
end, emu.callbackType.exec, 0xEF76)

emu.addEventCallback(function()
  frame = frame + 1
  local state = byte(0x00)
  local phase = byte(0x64)
  local opp = byte(0x68)

  if state == 5 and phase == 0 then
    if not activeCapture and not captured[opp] then
      activeCapture = true
      curOpp = opp
      curPose = 0
      waitFrames = 4
    elseif activeCapture then
      if waitFrames > 0 then
        waitFrames = waitFrames - 1
      else
        local key = string.format('opp-%d-pose-%d', curOpp, curPose)
        local f = io.open(dataFolder .. '/' .. key .. '.png', 'wb')
        if f then f:write(emu.takeScreenshot()); f:close() end
        curPose = curPose + 1
        waitFrames = 2
        if curPose >= 9 then
          captured[curOpp] = true
          activeCapture = false
          -- Win current fight to advance to next opponent
          emu.write(0xBB, 144, ram)
          emu.write(0xDC, 8, ram)
        end
      end
    end
  elseif state == 5 and phase == 1 then
    -- Clear bonus stage immediately
    emu.write(0xB8, 1, ram)
    emu.write(0x6B, 6, ram)
    emu.write(0xAF, 1, ram)
  end

  if captured[0] and captured[1] and captured[2] and captured[3] and captured[4] then
    emu.log('Captured all 45 opponent poses.')
    emu.stop(0)
  end
  if frame >= 6000 then
    emu.log('Timeout before all opponents captured.')
    emu.stop(1)
  end
  lastState = state
end, emu.eventType.endFrame)

emu.addEventCallback(function()
  local state = byte(0x00)
  emu.setInput({
    start = frame >= 120 and frame < 123,
    select = false,
    a = state == 5 and not activeCapture and frame % 12 < 4,
    b = false, up = false, down = false, left = false, right = false,
  }, 0, 0)
end, emu.eventType.inputPolled)
