import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Headphones,
  Info,
  Plus,
  Settings,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APPLE_MULTIPLIERS } from '../data/platformData';
import { playClickSound, playLoseSound, playWinSound } from '../utils/sound';
import {
  AppleSpinnerSvg,
  AppleTileSvg,
  BadAppleSvg,
  GoodAppleSvg,
  OrchardTreeBackdrop,
  PalmFrondsForeground,
} from './GameVisuals';

const COLS = 5;
const ROWS = APPLE_MULTIPLIERS.length;

interface ActiveRound {
  bet: number;
  currentRow: number;
  layout: boolean[][];
  picks: number[];
}

interface FinishedRound {
  status: 'won' | 'lost';
  layout: boolean[][];
  picks: number[];
  win: number;
  bet: number;
  lostRow: number;
  lastRow: number;
}

interface AlertDialogState {
  message: string;
  needsDeposit: boolean;
}

function fmtAmt(value: number): string {
  const n = Math.round((Number(value) || 0) * 100) / 100;
  return Number.isInteger(n) ? String(n) : String(n);
}

function generateAppleLayout(): boolean[][] {
  return APPLE_MULTIPLIERS.map((_, rowIdx) => {
    const goodCount = rowIdx < 4 ? 4 : rowIdx < 7 ? 3 : rowIdx < 9 ? 2 : 1;
    const row = Array.from({ length: COLS }, (_, i) => i < goodCount);
    for (let i = row.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [row[i], row[j]] = [row[j], row[i]];
    }
    return row;
  });
}

const MiniPredictionApple: React.FC<{ good: boolean }> = ({ good }) => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#3B1908" stroke="#5C2D14" strokeWidth="1" />
    <path d="M12 6.2C12 4.4 13.3 3.1 14.8 2.6" stroke="#A16207" strokeWidth="1.4" strokeLinecap="round" />
    {good ? (
      <>
        <path d="M12.4 5C14.8 3.2 17.5 3.6 18 5.6C16.2 6.6 13.9 6.2 12.4 5Z" fill="#22C55E" />
        <path
          d="M12 7.2C9.6 5.8 5.6 7 5.6 12.2C5.6 16.8 8.8 20.2 11 20.2C11.6 20.2 11.8 19.8 12 19.8C12.2 19.8 12.4 20.2 13 20.2C15.2 20.2 18.4 16.8 18.4 12.2C18.4 7 14.4 5.8 12 7.2Z"
          fill="#EF4444"
        />
      </>
    ) : (
      <>
        <path d="M9.5 8.5C10.8 10.5 10.8 14.5 9.5 16.5H14.5C13.2 14.5 13.2 10.5 14.5 8.5H9.5Z" fill="#FEF3C7" />
        <path
          d="M12 7.2C9.8 6 7.4 6.8 7 9C8.4 8.9 9.8 9.3 10.8 8.9C11.5 8.6 12.5 8.6 13.2 8.9C14.2 9.3 15.6 8.9 17 9C16.6 6.8 14.2 6 12 7.2Z"
          fill="#B91C1C"
        />
        <path
          d="M7.2 15.8C7.9 18.4 9.8 19.6 11.1 19.6C11.6 19.6 11.8 19.2 12 19.2C12.2 19.2 12.4 19.6 12.9 19.6C14.2 19.6 16.1 18.4 16.8 15.8C15.4 16 14.2 15.6 13.1 15.8C12.4 16 11.6 16 10.9 15.8C9.8 15.6 8.6 16 7.2 15.8Z"
          fill="#B91C1C"
        />
      </>
    )}
  </svg>
);

export const ApplePage: React.FC = () => {
  const { user, settings, navigate, adjustBalance, showPredictions, toast } = useApp();

  const minBet = settings.minBet || 10;
  const maxBet = settings.maxBet || 5000;
  const minDeposit = settings.minDeposit || 400;

  const [betStr, setBetStr] = useState('10');
  const [round, setRound] = useState<ActiveRound | null>(null);
  const [finished, setFinished] = useState<FinishedRound | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [oneClickBet, setOneClickBet] = useState(false);
  const [alertDialog, setAlertDialog] = useState<AlertDialogState | null>(null);

  const parsedBet = parseFloat(betStr) || 0;
  const activeRow = round ? round.currentRow : finished ? finished.lastRow : 0;
  const showMultiplierValues = Boolean(round || finished);

  const currentWin = useMemo(() => {
    if (!round || round.currentRow === 0) return 0;
    return Math.round(round.bet * APPLE_MULTIPLIERS[round.currentRow - 1] * 100) / 100;
  }, [round]);

  const currentPrediction = useMemo(() => {
    if (!round) return null;
    const rowLayout = round.layout[round.currentRow];
    if (!rowLayout) return null;
    const safeCols: number[] = [];
    const losingCols: number[] = [];
    rowLayout.forEach((isGood, idx) => (isGood ? safeCols.push(idx) : losingCols.push(idx)));
    return {
      row: round.currentRow,
      multiplier: APPLE_MULTIPLIERS[round.currentRow],
      rowLayout,
      safeCols,
      losingCols,
    };
  }, [round]);

  function startRound(overrideBet?: number) {
    if (revealing) return;
    const wager = overrideBet ?? parsedBet;
    const currentBalance = user?.balance ?? 0;
    if (currentBalance <= 0) {
      setAlertDialog({
        message: `رصيدك صفر! يرجى الإيداع أولاً (الحد الأدنى ${minDeposit} ج.م) للعب`,
        needsDeposit: true,
      });
      return;
    }
    if (wager < minBet || wager > maxBet) {
      toast.error(`الرهان من ${minBet} إلى ${maxBet} ج.م`);
      return;
    }
    if (currentBalance < wager) {
      setAlertDialog({
        message: 'الرصيد غير كاف',
        needsDeposit: currentBalance < minBet,
      });
      return;
    }
    adjustBalance(-wager);
    if (soundEnabled) playClickSound();
    setFinished(null);
    setShowOverlay(false);
    setRound({
      bet: wager,
      currentRow: 0,
      layout: generateAppleLayout(),
      picks: [],
    });
  }

  function pickCell(colIdx: number) {
    if (!round || revealing) return;
    setRevealing(true);
    if (soundEnabled) playClickSound();

    const activeRowIdx = round.currentRow;
    const rowLayout = [...round.layout[activeRowIdx]];
    if (settings.appleRigMode === 'force_win') {
      rowLayout[colIdx] = true;
    } else if (settings.appleRigMode === 'force_loss') {
      rowLayout[colIdx] = false;
    }
    const nextLayout = round.layout.map((r, i) => (i === activeRowIdx ? rowLayout : r));
    const isGood = rowLayout[colIdx];
    const nextPicks = [...round.picks, colIdx];

    window.setTimeout(() => {
      setRevealing(false);
      if (isGood) {
        if (activeRowIdx === ROWS - 1) {
          const totalWin =
            Math.round(round.bet * APPLE_MULTIPLIERS[ROWS - 1] * 100) / 100;
          adjustBalance(totalWin);
          if (soundEnabled) playWinSound();
          setFinished({
            status: 'won',
            layout: nextLayout,
            picks: nextPicks,
            win: totalWin,
            bet: round.bet,
            lostRow: -1,
            lastRow: ROWS - 1,
          });
          setRound(null);
          setShowOverlay(true);
        } else {
          if (soundEnabled) playWinSound();
          setRound({
            ...round,
            layout: nextLayout,
            currentRow: activeRowIdx + 1,
            picks: nextPicks,
          });
        }
      } else {
        if (soundEnabled) playLoseSound();
        setFinished({
          status: 'lost',
          layout: nextLayout,
          picks: nextPicks,
          win: 0,
          bet: round.bet,
          lostRow: activeRowIdx,
          lastRow: activeRowIdx,
        });
        setRound(null);
        window.setTimeout(() => setShowOverlay(true), 420);
      }
    }, 620);
  }

  function cashOut() {
    if (!round || round.currentRow < 1 || revealing) return;
    const reachedRow = round.currentRow - 1;
    const winAmount =
      Math.round(round.bet * APPLE_MULTIPLIERS[reachedRow] * 100) / 100;
    adjustBalance(winAmount);
    if (soundEnabled) playWinSound();
    setFinished({
      status: 'won',
      layout: round.layout,
      picks: round.picks,
      win: winAmount,
      bet: round.bet,
      lostRow: -1,
      lastRow: reachedRow,
    });
    setRound(null);
    setShowOverlay(true);
  }

  function handleQuickBet(nextVal: number) {
    setBetStr(String(nextVal));
    if (oneClickBet && !round && !finished) {
      startRound(nextVal);
    }
  }

  return (
    <div
      className="relative h-dvh w-full overflow-hidden flex flex-col text-white select-none"
      dir="ltr"
    >
      <OrchardTreeBackdrop />
      <PalmFrondsForeground />

      {/* Top Header matching video (i) + Headset | + Balance + APPLE OF FORTUNE | > */}
      <header className="relative z-20 flex items-start justify-between px-3.5 pt-[max(0.65rem,env(safe-area-inset-top))] pb-1 shrink-0 w-full max-w-[440px] mx-auto">
        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setRulesOpen(true)}
            className="grid size-8 place-items-center rounded-full text-white/90 hover:text-white hover:bg-white/10 transition"
            aria-label="شرح اللعبة"
          >
            <Info className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setSupportOpen(true)}
            className="grid size-8 place-items-center rounded-full border border-white/35 text-white/90 hover:text-white hover:bg-white/10 transition"
            aria-label="الدعم"
          >
            <Headphones className="size-4" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 rounded-full bg-black/45 border border-white/15 pl-1 pr-3 py-0.5 shadow-sm">
            <button
              type="button"
              onClick={() => navigate('deposit')}
              className="grid size-6 place-items-center rounded-full bg-[#38c734] text-white hover:brightness-110 transition"
              aria-label="إيداع"
            >
              <Plus className="size-4" strokeWidth={2.75} />
            </button>
            <span className="font-mono text-xs font-extrabold tabular-nums text-white" dir="rtl">
              {fmtAmt(user?.balance ?? 0)} ج.م
            </span>
          </div>
          <h1 className="mt-1 text-center text-[11px] font-bold tracking-[0.06em] text-white/95 uppercase">
            APPLE OF FORTUNE
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="grid size-8 place-items-center rounded-full text-white/90 hover:text-white hover:bg-white/10 transition pt-0.5"
          aria-label="رجوع"
        >
          <ChevronRight className="size-6" />
        </button>
      </header>

      {/* Prediction Card (visible when enabled in admin dashboard) */}
      {showPredictions && (
        <div
          className="pointer-events-none absolute right-2.5 top-[66px] z-35 w-[154px] rounded-xl border border-amber-500/75 bg-[#46240c]/88 px-2.5 py-2 text-[10px] leading-tight text-amber-100 shadow-lg text-right"
          dir="rtl"
        >
          <p className="font-bold text-amber-300">توقعات الجولة</p>
          {currentPrediction ? (
            <>
              <p className="mt-0.5 font-semibold tabular-nums" dir="ltr">
                x{currentPrediction.multiplier.toFixed(2)} · الصف {currentPrediction.row + 1}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-1" dir="ltr">
                {currentPrediction.rowLayout.map((isGood, idx) => (
                  <MiniPredictionApple key={idx} good={isGood} />
                ))}
              </div>
              <p className="mt-1.5 text-amber-200/95">
                آمنة: {currentPrediction.safeCols.map((c) => c + 1).join(', ')}
              </p>
              <p className="text-amber-200/75">
                خاسرة: {currentPrediction.losingCols.map((c) => c + 1).join(', ')}
              </p>
            </>
          ) : (
            <p className="mt-0.5 text-amber-200/85">ابدأ جولة لعرض البيانات.</p>
          )}
        </div>
      )}

      {/* 10x5 Board with Left Multiplier Column matching video */}
      <div className="relative z-10 min-h-0 flex-1 overflow-hidden w-full max-w-[436px] mx-auto px-2.5 py-1">
        <div className="flex h-full flex-col-reverse justify-between gap-[3px]">
          {Array.from({ length: ROWS }).map((_, rowIdx) => {
            const isCurrent = rowIdx === activeRow;
            const isCleared = round
              ? rowIdx < activeRow
              : finished
                ? rowIdx < finished.lastRow
                : false;
            const isAllRevealed = Boolean(finished && showOverlay);

            // Subtle upper depth opacity while keeping all 10 wood coins clearly visible like the video
            const rowOpacity = isAllRevealed
              ? 1
              : round
                ? isCurrent || isCleared
                  ? 1
                  : Math.max(0.55, 0.94 - (rowIdx - activeRow) * 0.05)
                : isCurrent
                  ? 1
                  : Math.max(0.56, 0.94 - rowIdx * 0.045);

            return (
              <div
                key={rowIdx}
                className="relative flex min-h-0 flex-1 items-center justify-between gap-2"
              >
                {/* Left Multiplier Slot matching video */}
                <div
                  className={`relative z-10 grid h-[80%] max-h-[36px] w-[62px] shrink-0 place-items-center rounded-[8px] text-[12px] font-extrabold tabular-nums transition-all duration-200 ${
                    isCurrent
                      ? 'bg-[#3fd431] text-white shadow-[0_0_12px_rgba(63,212,49,0.55)]'
                      : 'bg-black/28 border border-white/5 text-white/95'
                  }`}
                >
                  {showMultiplierValues ? `x${APPLE_MULTIPLIERS[rowIdx].toFixed(2)}` : ''}
                </div>

                {/* 5 Wooden Apple Coins */}
                <div className="flex flex-1 min-w-0 h-full items-center justify-between gap-1">
                  {Array.from({ length: COLS }).map((__, colIdx) => {
                    const pickedCol =
                      (finished ? finished.picks[rowIdx] : round?.picks[rowIdx]) === colIdx;
                    const revealedRow =
                      finished && (showOverlay || rowIdx === finished.lostRow)
                        ? finished.layout[rowIdx]
                        : null;
                    const cellStatus = revealedRow
                      ? revealedRow[colIdx]
                        ? 'good'
                        : 'bad'
                      : null;
                    const canPick = Boolean(round && isCurrent && !revealing && !finished);

                    // Idle previews bottom row with glowing orange crest discs like 00:00-00:03
                    const showActiveDisc = Boolean(
                      (!round && !finished && rowIdx === 0) || (round && isCurrent)
                    );

                    const cellOpacity =
                      !cellStatus && isCleared && !pickedCol ? 0.72 : rowOpacity;

                    return (
                      <button
                        key={colIdx}
                        type="button"
                        disabled={!canPick}
                        onClick={() => pickCell(colIdx)}
                        aria-label={`اختر ${colIdx + 1}`}
                        className={`relative z-10 aspect-square h-full max-h-[52px] w-auto shrink-0 rounded-full transition-transform duration-200 ${
                          canPick
                            ? 'cursor-pointer hover:scale-[1.06] active:scale-95 drop-shadow-[0_0_8px_rgba(249,115,22,0.72)]'
                            : showActiveDisc
                              ? 'drop-shadow-[0_0_7px_rgba(249,115,22,0.55)]'
                              : ''
                        }`}
                        style={{ opacity: cellOpacity }}
                      >
                        {cellStatus === 'good' ? (
                          <GoodAppleSvg className="size-full" />
                        ) : cellStatus === 'bad' ? (
                          <BadAppleSvg className="size-full" />
                        ) : !cellStatus && isCleared && pickedCol ? (
                          <GoodAppleSvg className="size-full" />
                        ) : (
                          <AppleTileSvg active={showActiveDisc} className="size-full" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Center 1X Spinner matching 00:10 & 00:01 */}
        {revealing && (
          <div className="absolute inset-0 z-30 grid place-items-center pointer-events-none">
            <AppleSpinnerSvg className="size-14" />
          </div>
        )}

        {/* Win / Loss Board Overlay matching 00:08 & 00:02 */}
        {finished && showOverlay && (
          <div
            onClick={() => setShowOverlay(false)}
            className="absolute inset-0 z-30 grid place-items-center bg-black/50 backdrop-blur-[1px] cursor-pointer rounded-xl"
          >
            <div className="text-center px-4" dir="rtl">
              {finished.status === 'won' ? (
                <>
                  <p className="text-4xl font-black text-[#58e63d] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
                    الفوز!
                  </p>
                  <p className="mt-2 text-lg font-extrabold text-white tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    أرباحك: {fmtAmt(finished.win)} ج.م
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[28px] leading-tight font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                    حظاً أوفر في المرة القادمة
                  </p>
                  <p className="mt-2 text-base font-bold text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    حاول مرة أخرى
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls matching both videos */}
      <div className="relative z-40 space-y-2 px-3.5 pt-1.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] shrink-0 w-full max-w-[440px] mx-auto">
        {round ? (
          <>
            <div
              className="rounded-lg bg-[#0d1c1e]/82 border border-white/10 py-3 text-center text-base font-extrabold text-white tabular-nums shadow"
              dir="rtl"
            >
              الأرباح الحالية: {fmtAmt(currentWin)} ج.م
            </div>
            <button
              type="button"
              onClick={cashOut}
              disabled={round.currentRow < 1 || revealing}
              className={`w-full rounded-lg py-3.5 text-base font-extrabold transition ${
                round.currentRow >= 1 && !revealing
                  ? 'bg-gradient-to-b from-[#2f92dc] to-[#1e74bd] text-white shadow hover:brightness-105 active:scale-[0.99]'
                  : 'bg-[#2a556e]/70 text-white/45 cursor-not-allowed'
              }`}
            >
              خذ الأرباح
            </button>
          </>
        ) : finished ? (
          <>
            <button
              type="button"
              onClick={() => startRound(finished.bet)}
              className="w-full rounded-lg bg-gradient-to-b from-[#2f92dc] to-[#1e74bd] py-3.5 text-base font-extrabold text-white tabular-nums shadow hover:brightness-105 active:scale-[0.99] transition"
              dir="rtl"
            >
              العب مرة أخرى؟ ({fmtAmt(finished.bet)} ج.م)
            </button>
            <button
              type="button"
              onClick={() => {
                setFinished(null);
                setShowOverlay(false);
              }}
              className="w-full rounded-lg border-[1.5px] border-white/85 bg-[#0a1a1d]/75 py-3 text-base font-bold text-white hover:bg-[#0a1a1d]/90 active:scale-[0.99] transition"
            >
              مبلغ رهان جديد
            </button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2" dir="ltr">
              <BetQuickBtn
                label="MAX"
                onClick={() => {
                  const bal = Math.floor(user?.balance ?? 0);
                  if (bal <= 0) {
                    setAlertDialog({
                      message: `رصيدك صفر! يرجى الإيداع أولاً (الحد الأدنى ${minDeposit} ج.م) للعب`,
                      needsDeposit: true,
                    });
                    return;
                  }
                  if (bal < minBet) {
                    setAlertDialog({
                      message: 'الرصيد غير كاف',
                      needsDeposit: true,
                    });
                    return;
                  }
                  handleQuickBet(Math.min(maxBet, bal));
                }}
              />
              <BetQuickBtn
                label="X/2"
                onClick={() =>
                  handleQuickBet(
                    Math.max(minBet, Math.round((parsedBet / 2) * 100) / 100)
                  )
                }
              />
              <BetQuickBtn
                label="X2"
                onClick={() => handleQuickBet(Math.min(maxBet, parsedBet * 2 || minBet))}
              />
              <BetQuickBtn label="MIN" onClick={() => handleQuickBet(minBet)} />
            </div>

            <div className="flex items-stretch gap-2.5" dir="ltr">
              <button
                type="button"
                onClick={() => startRound()}
                className="w-[41%] rounded-lg bg-gradient-to-b from-[#2f92dc] to-[#1e74bd] py-3 text-base font-extrabold text-white shrink-0 shadow hover:brightness-105 active:scale-[0.98] transition"
              >
                العب
              </button>
              <div
                className="flex-1 rounded-lg bg-[#0d1c1e]/82 border border-white/10 px-3 py-2 flex flex-col justify-center text-right"
                dir="rtl"
              >
                <div className="flex items-center gap-1 border-b border-white/65 pb-1">
                  <input
                    value={betStr}
                    onChange={(e) => setBetStr(e.target.value.replace(/[^\d.]/g, ''))}
                    inputMode="decimal"
                    className="w-full bg-transparent text-base font-extrabold text-white outline-none tabular-nums text-right"
                    aria-label="مبلغ الرهان"
                  />
                  <span className="text-sm font-bold text-white/95 shrink-0">ج.م</span>
                </div>
                <p className="mt-1 text-[10px] font-medium text-white/80 tabular-nums">
                  من {minBet} ج.م - إلى {maxBet} ج.م
                </p>
              </div>
            </div>

            {/* Bottom Utility Row matching 00:00 */}
            <div className="flex items-center justify-between px-3 pt-0.5 text-[11px] font-bold text-white/90" dir="rtl">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="flex items-center gap-1.5 hover:text-white transition py-1"
              >
                <Settings className="size-3.5 text-white/85" />
                <span>إعدادات</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !oneClickBet;
                  setOneClickBet(next);
                  toast.success(
                    next ? 'تم تفعيل الرهان بنقرة واحدة' : 'تم إيقاف الرهان بنقرة واحدة'
                  );
                }}
                className={`flex items-center gap-1.5 transition py-1 ${
                  oneClickBet ? 'text-[#5ee63d]' : 'text-white/90 hover:text-white'
                }`}
              >
                <ShieldCheck className="size-3.5" />
                <span>الرهان بنقرة واحدة</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Alert Dialog */}
      {alertDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-5"
          onClick={() => setAlertDialog(null)}
        >
          <div
            className="w-full max-w-sm rounded-sm bg-white p-5 text-[#1b3a53] shadow-2xl"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-base font-bold text-[#1b3a53]">رسالة</h2>
              <button
                type="button"
                onClick={() => setAlertDialog(null)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="إغلاق"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="pb-5 text-sm font-medium text-[#334155] leading-relaxed">
              {alertDialog.message}
            </p>
            <div className="space-y-2">
              {alertDialog.needsDeposit && (
                <button
                  type="button"
                  onClick={() => {
                    setAlertDialog(null);
                    navigate('deposit');
                  }}
                  className="w-full rounded-sm bg-[#2f6b34] py-3 text-base font-bold text-white hover:bg-[#27592b] transition-colors"
                >
                  إيداع الآن (الحد الأدنى {minDeposit} ج.م)
                </button>
              )}
              <button
                type="button"
                onClick={() => setAlertDialog(null)}
                className={`w-full rounded-sm py-3 text-base font-bold transition-colors ${
                  alertDialog.needsDeposit
                    ? 'bg-slate-200 text-[#1b3a53] hover:bg-slate-300'
                    : 'bg-[#2f6b34] text-white hover:bg-[#27592b]'
                }`}
              >
                موافق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {rulesOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setRulesOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0b2520] border border-white/15 p-5 space-y-3 text-right text-white"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-bold text-base">كيفية لعب Apple Of Fortune</h2>
              <button type="button" onClick={() => setRulesOpen(false)} aria-label="إغلاق">
                <X size={20} className="text-white/60" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-white/85 leading-relaxed list-disc pr-4">
              <li>حدد قيمة الرهان واضغط "العب" لبدء الصعود من الصف الأول (x1.23).</li>
              <li>اختر تفاحة واحدة في كل صف للصعود نحو مضاعف أعلى حتى x349.68.</li>
              <li>إذا ظهرت تفاحة سليمة يرتفع ربحك ويمكنك الضغط على "خذ الأرباح" في أي وقت.</li>
              <li>إذا ظهرت التفاحة المأكولة تنتهي الجولة وتظهر خريطة التفاح بالكامل.</li>
            </ul>
            <button
              type="button"
              onClick={() => setRulesOpen(false)}
              className="w-full rounded-xl bg-[#2483cf] py-2.5 text-sm font-bold text-white"
            >
              فهمت، ابدأ اللعب
            </button>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0b2520] border border-white/15 p-5 space-y-4 text-right text-white"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-bold text-base">إعدادات اللعبة</h2>
              <button type="button" onClick={() => setSettingsOpen(false)} aria-label="إغلاق">
                <X size={20} className="text-white/60" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className="w-full flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm font-semibold"
            >
              <span className="flex items-center gap-2">
                {soundEnabled ? <Volume2 className="size-4 text-[#5ee63d]" /> : <VolumeX className="size-4 text-white/50" />}
                المؤثرات الصوتية
              </span>
              <span className={soundEnabled ? 'text-[#5ee63d]' : 'text-white/50'}>
                {soundEnabled ? 'مفعّل' : 'صامت'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                setRulesOpen(true);
              }}
              className="w-full rounded-xl bg-white/10 py-2.5 text-sm font-bold text-white hover:bg-white/15 transition"
            >
              قواعد اللعبة والمضاعفات
            </button>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {supportOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setSupportOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-[#0b2520] border border-white/15 p-5 space-y-3 text-right text-white"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-bold text-base">مركز المساعدة</h2>
              <button type="button" onClick={() => setSupportOpen(false)} aria-label="إغلاق">
                <X size={20} className="text-white/60" />
              </button>
            </div>
            <p className="text-xs text-white/80 leading-relaxed">
              تُحتسب جميع الأرباح تلقائياً وتُضاف إلى رصيدك فور الضغط على "خذ الأرباح". في حال الحاجة لإيداع أو سحب يمكنك الانتقال لقسم الإيداع من علامة (+) أعلى الشاشة.
            </p>
            <button
              type="button"
              onClick={() => setSupportOpen(false)}
              className="w-full rounded-xl bg-[#2483cf] py-2.5 text-sm font-bold text-white"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const BetQuickBtn: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-lg bg-gradient-to-b from-[#2f92dc] to-[#1e74bd] py-2.5 text-xs font-extrabold tracking-wide text-white shadow hover:brightness-105 active:scale-[0.98] transition whitespace-nowrap"
  >
    {label}
  </button>
);
