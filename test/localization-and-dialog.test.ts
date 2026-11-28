import test from 'node:test';
import assert from 'node:assert/strict';
import { DialogRunner, LocalizationManager, UIDialogBox } from '../src';

test('MAV-013: LocalizationManager resolves nested keys, interpolates params, and falls back', () => {
  const i18n = new LocalizationManager('en', 'en');
  i18n.loadLocale('en', {
    ui: {
      welcome: 'Welcome, {player}!',
      onlyEn: 'English fallback',
    },
  });
  i18n.loadLocale('es', {
    ui: {
      welcome: '¡Bienvenido, {player}!',
    },
  });

  assert.equal(i18n.t('ui.welcome', { player: 'Mav' }), 'Welcome, Mav!');
  i18n.setLocale('es');
  assert.equal(i18n.t('ui.welcome', { player: 'Mav' }), '¡Bienvenido, Mav!');
  assert.equal(i18n.t('ui.onlyEn'), 'English fallback');
  assert.equal(i18n.t('missing.key'), 'missing.key');
});

test('MAV-013: UIDialogBox typewriter reveals text and DialogRunner branches on choices', () => {
  const box = new UIDialogBox({
    id: 'dlg',
    bounds: { x: 20, y: 180, width: 520, height: 90 },
    charsPerSecond: 10,
  });

  let ended = false;
  let bought = false;
  const runner = new DialogRunner(box, [
    {
      id: 'greet',
      speaker: 'Merchant',
      text: 'Hello hero!',
      choices: [
        { label: 'Buy', nextId: 'sold', onSelect: () => { bought = true; } },
        { label: 'Leave' },
      ],
    },
    {
      id: 'sold',
      speaker: 'Merchant',
      text: 'Enjoy!',
    },
  ]);
  runner.onEnd = () => { ended = true; };

  runner.start('greet');
  assert.equal(box.IsTyping, true);
  box.update(0.5); // 5 chars
  assert.equal(box.VisibleText, 'Hello');

  // First click/skip finishes typewriter
  box.skipOrAdvance();
  assert.equal(box.IsTyping, false);
  assert.equal(box.VisibleText, 'Hello hero!');

  // Select choice 0 ("Buy") -> moves to 'sold'
  assert.equal(box.selectChoice(0), true);
  assert.equal(bought, true);
  assert.equal(runner.Current?.id, 'sold');

  // Skip & advance from 'sold' -> ends dialog
  box.skipOrAdvance();
  box.skipOrAdvance();
  assert.equal(ended, true);
  assert.equal(box.visible, false);
});
