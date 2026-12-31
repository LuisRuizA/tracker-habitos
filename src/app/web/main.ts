type PieceColor = 'w' | 'b';
type PieceType = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';

interface ChessPiece {
    color: PieceColor;
    type: PieceType;
}

interface BoardMove {
    r: number;
    c: number;
    capture: boolean;
}

interface LastMove {
    fromR: number;
    fromC: number;
    toR: number;
    toC: number;
}

interface HabitItem {
    id: number;
    title: string;
    category: string;
    lastDoneDay: string;
}

interface AppState {
    nickname: string;
    avatar: PieceType;
    theme: 'dark' | 'light';
    playerSide: PieceColor;
    volumeEnabled: boolean;
    playSeconds: number;
    streak: number;
    lastActiveDay: string;
    streakLost: boolean;
    turnsPlayed: number;
    board: (ChessPiece | null)[][];
    lastMove: LastMove | null;
    habits: HabitItem[];
}

interface AudioContextConstructor {
    new (): AudioContext;
}

(function () {
    const STORAGE_KEY = 'hack_habitos_ajedrez_v8';
    const SYNC_CHANNEL = 'hack_habitos_sprint5_sync';

    const AVATAR_PIECES: { id: PieceType; label: string }[] = [
        { id: 'king', label: 'Rey' },
        { id: 'queen', label: 'Reina' },
        { id: 'rook', label: 'Torre' },
        { id: 'bishop', label: 'Alfil' },
        { id: 'knight', label: 'Caballo' },
        { id: 'pawn', label: 'Peón' },
    ];

    function pieceSvg(type: PieceType, color: PieceColor): string {
        const fill = color === 'w' ? '#ffffff' : '#1b2432';
        const stroke = color === 'w' ? '#1e293b' : '#f8fafc';
        const detail = color === 'w' ? '#334155' : '#cbd5e1';

        const pedestal = `
      <rect x="13" y="53" width="38" height="5" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      <path d="M17 53 L20 48 H44 L47 53 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
    `;

        const shapes: Record<PieceType, string> = {
            pawn: `
        <circle cx="32" cy="21" r="7.5" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/>
        <path d="M24 31 C24 28.5 40 28.5 40 31 L38 35 H26 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <path d="M26 35 L22 48 H42 L38 35 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
      `,
            rook: `
        <path d="M21 22 H43 L41 48 H23 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M19 22 V13 H25 V17 H29 V13 H35 V17 H39 V13 H45 V22 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <line x1="23" y1="27" x2="41" y2="27" stroke="${detail}" stroke-width="1.6"/>
      `,
            knight: `
        <path d="M22 48 L24 36 C20 33 19 28 23 22 L27 15 L31 18 C37 17 43 21 43 29 C43 34 40 37 39 48 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="29" cy="22" r="1.8" fill="${stroke}"/>
        <path d="M35 22 C38 25 39 29 37 34" fill="none" stroke="${detail}" stroke-width="1.6" stroke-linecap="round"/>
      `,
            bishop: `
        <circle cx="32" cy="11" r="2.6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
        <path d="M32 14 C24 19 22 28 26 35 L23 48 H41 L38 35 C42 28 40 19 32 14 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
        <path d="M29 23 L35 29 M35 23 L29 29" stroke="${detail}" stroke-width="1.6" stroke-linecap="round"/>
      `,
            queen: `
        <path d="M22 48 L17 20 L25 31 L32 15 L39 31 L47 20 L42 48 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="17" cy="17" r="2.2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="32" cy="12" r="2.5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
        <circle cx="47" cy="17" r="2.2" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
      `,
            king: `
        <path d="M32 10 V19 M28 14 H36" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M22 48 L20 25 C20 21 26 20 32 23 C38 20 44 21 44 25 L42 48 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="22" y1="33" x2="42" y2="33" stroke="${detail}" stroke-width="1.6"/>
      `,
        };

        return `<svg viewBox="0 0 64 64" width="44" height="44" xmlns="http://www.w3.org/2000/svg">${shapes[type] || shapes.pawn}${pedestal}</svg>`;
    }

    function themeIconSvg(theme: 'dark' | 'light'): string {
        if (theme === 'light') {
            return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
        }
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }

    function sidePawnIconSvg(side: PieceColor): string {
        const isWhite = side === 'w';
        const fill = isWhite ? '#ffffff' : '#111827';
        const stroke = isWhite ? '#0f172a' : '#f8fafc';
        return `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="6.8" r="3.4" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><path d="M8.2 17.5 L9.8 11.2 H14.2 L15.8 17.5 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/><rect x="6.5" y="18.2" width="11" height="2.4" rx="1.1" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/></svg>`;
    }

    function volumeIconSvg(enabled: boolean): string {
        if (enabled) {
            return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
        }
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
    }

    function cameraIconSvg(): string {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
    }

    function checkSvg(): string {
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;
    }

    let audioCtx: AudioContext | null = null;
    function playTone(freq: number, durationMs: number, type: OscillatorType, gainVal: number): void {
        if (!state.volumeEnabled) return;
        try {
            const win = window as unknown as {
                AudioContext?: AudioContextConstructor;
                webkitAudioContext?: AudioContextConstructor;
            };
            const Ctx = win.AudioContext || win.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') void audioCtx.resume();

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = type || 'sine';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            const g = gainVal || 0.06;
            gain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(g, audioCtx.currentTime + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durationMs / 1000);

            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + durationMs / 1000 + 0.02);
        } catch (err) {
            void err;
        }
    }

    function pulseHaptic(pattern: number | number[]): void {
        if (!state.volumeEnabled) return;
        try {
            if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                navigator.vibrate(pattern);
            }
        } catch (err) {
            void err;
        }
    }

    let cameraStream: MediaStream | null = null;

    async function openCameraModal(): Promise<void> {
        const modal = document.getElementById('cameraModal');
        const video = document.getElementById('cameraVideo') as HTMLVideoElement | null;
        const snapshot = document.getElementById('cameraSnapshot') as HTMLImageElement | null;
        if (!modal || !video) return;
        if (snapshot) snapshot.hidden = true;
        modal.hidden = false;

        if (!navigator.mediaDevices?.getUserMedia) {
            showToast('Cámara no disponible en este navegador.');
            return;
        }
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
            video.srcObject = cameraStream;
        } catch (err) {
            void err;
            showToast('Permiso de cámara denegado o sin HTTPS.');
        }
    }

    function closeCameraModal(): void {
        const modal = document.getElementById('cameraModal');
        const video = document.getElementById('cameraVideo') as HTMLVideoElement | null;
        if (cameraStream) {
            cameraStream.getTracks().forEach((t) => t.stop());
            cameraStream = null;
        }
        if (video) video.srcObject = null;
        if (modal) modal.hidden = true;
    }

    function capturePhoto(): void {
        const video = document.getElementById('cameraVideo') as HTMLVideoElement | null;
        const canvas = document.getElementById('cameraCanvas') as HTMLCanvasElement | null;
        const snapshot = document.getElementById('cameraSnapshot') as HTMLImageElement | null;
        if (!video || !canvas || !snapshot || !cameraStream) return;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        snapshot.src = canvas.toDataURL('image/png');
        snapshot.hidden = false;
        showToast('Foto capturada.');
    }

    function soundHabitDone(): void {
        playTone(587.33, 120, 'triangle', 0.07);
        window.setTimeout(() => playTone(880, 160, 'triangle', 0.07), 90);
        pulseHaptic([45, 30, 65]);
    }

    function soundMove(captured: boolean): void {
        if (captured) {
            playTone(260, 140, 'sawtooth', 0.06);
            window.setTimeout(() => playTone(190, 150, 'sawtooth', 0.05), 70);
            pulseHaptic([60, 25, 60]);
        } else {
            playTone(440, 85, 'sine', 0.05);
            pulseHaptic(20);
        }
    }

    function soundTick(): void {
        playTone(960, 55, 'sine', 0.045);
    }

    function createInitialBoard(): (ChessPiece | null)[][] {
        const backRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        const board: (ChessPiece | null)[][] = Array.from({ length: 8 }, () => Array<ChessPiece | null>(8).fill(null));
        for (let c = 0; c < 8; c++) {
            board[0][c] = { color: 'b', type: backRank[c] };
            board[1][c] = { color: 'b', type: 'pawn' };
            board[6][c] = { color: 'w', type: 'pawn' };
            board[7][c] = { color: 'w', type: backRank[c] };
        }
        return board;
    }

    function todayKey(): string {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    }

    function dayNumberFromKey(key: string): number | null {
        if (!key) return null;
        const parts = key.split('-').map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
        return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
    }

    function defaultState(): AppState {
        return {
            nickname: 'Jugador',
            avatar: 'king',
            theme: 'dark',
            playerSide: 'w',
            volumeEnabled: true,
            playSeconds: 0,
            streak: 0,
            lastActiveDay: '',
            streakLost: false,
            turnsPlayed: 0,
            board: createInitialBoard(),
            lastMove: null,
            habits: [
                { id: 1, title: 'Hacer ejercicio', category: 'Ejercicio', lastDoneDay: '' },
                { id: 2, title: 'Beber agua', category: 'Salud', lastDoneDay: '' },
                { id: 3, title: 'Leer 10 páginas', category: 'Leer', lastDoneDay: '' },
                { id: 4, title: 'Dormir a tiempo', category: 'Dormir', lastDoneDay: '' },
            ],
        };
    }

    function syncDailyStreak(st: AppState): void {
        const todayNum = dayNumberFromKey(todayKey());
        const lastNum = dayNumberFromKey(st.lastActiveDay);
        if (lastNum !== null && todayNum !== null && todayNum - lastNum > 1) {
            st.streak = 0;
            st.streakLost = true;
        }
    }

    function loadState(): AppState {
        try {
            const raw = window.localStorage?.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw) as Partial<AppState>;
                if (parsed && Array.isArray(parsed.board) && Array.isArray(parsed.habits)) {
                    const merged = Object.assign(defaultState(), parsed);
                    syncDailyStreak(merged);
                    return merged;
                }
            }
        } catch (err) {
            void err;
        }
        return defaultState();
    }

    let state: AppState = loadState();
    let selectedSquare: { r: number; c: number } | null = null;
    let legalMoves: BoardMove[] = [];
    let draftAvatar: PieceType = state.avatar;
    let dragSource: { r: number; c: number } | null = null;

    let clockActive = false;
    let opponentThinking = false;
    let clockIntervalId: number | null = null;
    let opponentTimeoutId: number | null = null;

    let authMode: 'login' | 'register' = 'login';
    let currentUser: { username: string; role: string } | null = null;

    const broadcastChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(SYNC_CHANNEL) : null;

    function saveState(): void {
        try {
            window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
            broadcastChannel?.postMessage({ at: Date.now() });
        } catch (err) {
            void err;
        }
    }

    let toastTimeoutId: number | null = null;
    function showToast(msg: string): void {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        if (toastTimeoutId) window.clearTimeout(toastTimeoutId);
        toastTimeoutId = window.setTimeout(() => toast.classList.remove('show'), 2200);
    }

    function spawnPlusTenBesideHabit(habitId: number): void {
        const item = document.querySelector(`.habit-item[data-habit-row="${habitId}"]`);
        if (!item) return;
        const badge = document.createElement('span');
        badge.className = 'plus-ten-float';
        badge.textContent = '+10 segundos';
        item.appendChild(badge);
        window.setTimeout(() => badge.remove(), 1650);
    }

    function formatPlayTime(sec: number): string {
        const safe = Math.max(0, Number(sec) || 0);
        return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
    }

    function stopClockInterval(): void {
        if (clockIntervalId) {
            window.clearInterval(clockIntervalId);
            clockIntervalId = null;
        }
    }

    function startClockInterval(): void {
        stopClockInterval();
        if (!clockActive || opponentThinking || state.playSeconds <= 0) return;
        clockIntervalId = window.setInterval(() => {
            if (!clockActive || opponentThinking) return;
            state.playSeconds -= 1;
            if (state.playSeconds > 0 && state.playSeconds <= 3) soundTick();
            if (state.playSeconds <= 0) {
                state.playSeconds = 0;
                clockActive = false;
                stopClockInterval();
                showToast('Se acabó tu tiempo de jugada. Completa un hábito para sumar +10 segundos.');
            }
            saveState();
            renderClockUI();
            renderBoard();
        }, 1000);
    }

    function clearOpponentAnalysis(): void {
        if (opponentTimeoutId) {
            window.clearTimeout(opponentTimeoutId);
            opponentTimeoutId = null;
        }
        opponentThinking = false;
    }

    function inBounds(r: number, c: number): boolean {
        return r >= 0 && r < 8 && c >= 0 && c < 8;
    }

    function isSquareAttackedBy(board: (ChessPiece | null)[][], targetR: number, targetC: number, attackerColor: PieceColor): boolean {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = board[r][c];
                if (p && p.color === attackerColor && getLegalMovesFor(board, r, c).some((m) => m.r === targetR && m.c === targetC)) {
                    return true;
                }
            }
        }
        return false;
    }

    function findKingSquare(board: (ChessPiece | null)[][], color: PieceColor): { r: number; c: number } | null {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = board[r][c];
                if (p && p.color === color && p.type === 'king') return { r, c };
            }
        }
        return null;
    }

    function getLegalMovesFor(board: (ChessPiece | null)[][], r: number, c: number): BoardMove[] {
        const piece = board[r][c];
        if (!piece) return [];
        const moves: BoardMove[] = [];
        const dir = piece.color === 'w' ? -1 : 1;

        const addSlide = (dr: number, dc: number) => {
            let nr = r + dr;
            let nc = c + dc;
            while (inBounds(nr, nc)) {
                const target = board[nr][nc];
                if (!target) moves.push({ r: nr, c: nc, capture: false });
                else {
                    if (target.color !== piece.color) moves.push({ r: nr, c: nc, capture: true });
                    break;
                }
                nr += dr;
                nc += dc;
            }
        };

        if (piece.type === 'pawn') {
            const oneR = r + dir;
            if (inBounds(oneR, c) && !board[oneR][c]) {
                moves.push({ r: oneR, c, capture: false });
                const twoR = r + dir * 2;
                if (r === (piece.color === 'w' ? 6 : 1) && inBounds(twoR, c) && !board[twoR][c]) {
                    moves.push({ r: twoR, c, capture: false });
                }
            }
            [-1, 1].forEach((dc) => {
                const nc = c + dc;
                if (inBounds(oneR, nc) && board[oneR][nc] && board[oneR][nc]?.color !== piece.color) {
                    moves.push({ r: oneR, c: nc, capture: true });
                }
            });
        } else if (piece.type === 'rook') {
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => addSlide(dr, dc));
        } else if (piece.type === 'bishop') {
            [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => addSlide(dr, dc));
        } else if (piece.type === 'queen') {
            [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => addSlide(dr, dc));
        } else if (piece.type === 'knight') {
            [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, dc]) => {
                const nr = r + dr;
                const nc = c + dc;
                if (inBounds(nr, nc)) {
                    const target = board[nr][nc];
                    if (!target || target.color !== piece.color) moves.push({ r: nr, c: nc, capture: Boolean(target) });
                }
            });
        } else if (piece.type === 'king') {
            [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]].forEach(([dr, dc]) => {
                const nr = r + dr;
                const nc = c + dc;
                if (inBounds(nr, nc)) {
                    const target = board[nr][nc];
                    if (!target || target.color !== piece.color) moves.push({ r: nr, c: nc, capture: Boolean(target) });
                }
            });
        }
        return moves;
    }

    function makeOpponentMove(): void {
        const oppColor: PieceColor = state.playerSide === 'w' ? 'b' : 'w';
        const candidates: { fromR: number; fromC: number; toR: number; toC: number; capture: boolean }[] = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = state.board[r][c];
                if (p?.color === oppColor) {
                    getLegalMovesFor(state.board, r, c).forEach((m) =>
                        candidates.push({ fromR: r, fromC: c, toR: m.r, toC: m.c, capture: m.capture }),
                    );
                }
            }
        }
        if (!candidates.length) return;
        candidates.sort((a, b) => Number(b.capture) - Number(a.capture));
        const pool = candidates.filter((m) => m.capture === candidates[0].capture);
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        const moving = state.board[chosen.fromR][chosen.fromC];
        if (!moving) return;

        const promoRow = oppColor === 'w' ? 0 : 7;
        let promoted = false;
        if (moving.type === 'pawn' && chosen.toR === promoRow) {
            moving.type = 'queen';
            promoted = true;
        }
        state.board[chosen.toR][chosen.toC] = moving;
        state.board[chosen.fromR][chosen.fromC] = null;
        state.lastMove = { fromR: chosen.fromR, fromC: chosen.fromC, toR: chosen.toR, toC: chosen.toC };
        soundMove(chosen.capture);

        const playerKing = findKingSquare(state.board, state.playerSide);
        const inCheck = playerKing && isSquareAttackedBy(state.board, playerKing.r, playerKing.c, oppColor);
        if (inCheck) showToast('¡Jaque a tu rey! Prepárate para responder.');
        else if (promoted) showToast('El oponente coronó un peón en Dama.');
        else if (chosen.capture) showToast('El oponente capturó una pieza.');
    }

    function scheduleOpponentTurn(): void {
        clearOpponentAnalysis();
        opponentThinking = true;
        stopClockInterval();
        renderClockUI();
        renderBoard();

        opponentTimeoutId = window.setTimeout(() => {
            makeOpponentMove();
            opponentThinking = false;
            saveState();
            render();
            if (clockActive && state.playSeconds > 0) startClockInterval();
        }, 2200);
    }

    function canPlayerMovePiece(): boolean {
        return !opponentThinking && clockActive && state.playSeconds > 0;
    }

    function handleSquareClick(r: number, c: number): void {
        if (opponentThinking) {
            showToast('El oponente está analizando su movimiento...');
            return;
        }
        if (state.playSeconds <= 0) {
            showToast('Completa un hábito para ganar +10 segundos de jugada.');
            return;
        }
        if (!clockActive) {
            showToast('Pulsa Jugar para activar tu tiempo de jugada.');
            return;
        }

        const match = legalMoves.find((m) => m.r === r && m.c === c);
        if (selectedSquare && match) {
            const { r: fromR, c: fromC } = selectedSquare;
            const piece = state.board[fromR][fromC];
            if (!piece) return;
            const promoRow = state.playerSide === 'w' ? 0 : 7;
            let promoted = false;
            if (piece.type === 'pawn' && r === promoRow) {
                piece.type = 'queen';
                promoted = true;
            }
            state.board[r][c] = piece;
            state.board[fromR][fromC] = null;
            state.lastMove = { fromR, fromC, toR: r, toC: c };
            state.turnsPlayed += 1;
            selectedSquare = null;
            legalMoves = [];
            soundMove(match.capture);

            const oppColor: PieceColor = state.playerSide === 'w' ? 'b' : 'w';
            const oppKing = findKingSquare(state.board, oppColor);
            const gaveCheck = oppKing && isSquareAttackedBy(state.board, oppKing.r, oppKing.c, state.playerSide);
            saveState();
            render();

            if (gaveCheck) showToast('¡Jaque! El oponente analiza su defensa...');
            else if (promoted) showToast('¡Coronaste a Dama! El oponente analiza...');
            else if (match.capture) showToast('¡Pieza capturada! El oponente analiza...');
            scheduleOpponentTurn();
            return;
        }

        const clickedPiece = state.board[r][c];
        if (clickedPiece && clickedPiece.color === state.playerSide && canPlayerMovePiece()) {
            selectedSquare = { r, c };
            legalMoves = getLegalMovesFor(state.board, r, c);
        } else {
            selectedSquare = null;
            legalMoves = [];
        }
        renderBoard();
    }

    function applyThemeAndIcons(): void {
        const theme: 'dark' | 'light' = state.theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        const btn = document.getElementById('themeToggleBtn');
        if (btn) btn.innerHTML = themeIconSvg(theme);
        const volBtn = document.getElementById('volumeToggleBtn');
        if (volBtn) volBtn.innerHTML = volumeIconSvg(state.volumeEnabled);
        const camBtn = document.getElementById('cameraToggleBtn');
        if (camBtn) camBtn.innerHTML = cameraIconSvg();
    }

    function renderHeaderProfile(): void {
        const info = AVATAR_PIECES.find((p) => p.id === state.avatar) || AVATAR_PIECES[0];
        const cleanName = (state.nickname || 'Jugador').trim() || 'Jugador';
        const avatarEl = document.getElementById('currentAvatarSvg');
        const titleEl = document.getElementById('playerTitle');
        const sideBtn = document.getElementById('sideToggleBtn');
        const authLink = document.getElementById('authOpenBtn');

        if (avatarEl) avatarEl.innerHTML = pieceSvg(info.id, state.playerSide);
        if (titleEl) titleEl.textContent = cleanName;
        if (sideBtn) sideBtn.innerHTML = sidePawnIconSvg(state.playerSide);
        if (authLink) authLink.textContent = currentUser ? currentUser.username : 'Iniciar sesión';
    }

    function renderModalAvatars(): void {
        const grid = document.getElementById('modalAvatarGrid');
        if (!grid) return;
        grid.innerHTML = AVATAR_PIECES.map((p) => {
            const cls = p.id === draftAvatar ? 'avatar-option-btn selected' : 'avatar-option-btn';
            return `<button type="button" class="${cls}" data-pick-avatar="${p.id}">${pieceSvg(p.id, state.playerSide)}<span>${p.label}</span></button>`;
        }).join('');
    }

    function openProfileModal(): void {
        draftAvatar = state.avatar;
        const input = document.getElementById('nicknameInput') as HTMLInputElement | null;
        if (input) input.value = state.nickname || '';
        renderModalAvatars();
        const modal = document.getElementById('profileModal');
        if (modal) modal.hidden = false;
        input?.focus();
    }

    function closeProfileModal(): void {
        const modal = document.getElementById('profileModal');
        if (modal) modal.hidden = true;
    }

    function renderClockUI(): void {
        const formatted = formatPlayTime(state.playSeconds);
        const clockEl = document.getElementById('gameClockDisplay');
        if (clockEl) {
            clockEl.textContent = formatted;
            clockEl.className = state.playSeconds > 0 && state.playSeconds <= 3 ? 'clock-time urgent' : 'clock-time';
        }
        const statEl = document.getElementById('timeStatDisplay');
        if (statEl) statEl.textContent = formatted;

        const badge = document.getElementById('clockPhaseBadge');
        const playBtn = document.getElementById('playClockBtn') as HTMLButtonElement | null;
        if (badge) {
            if (opponentThinking) {
                badge.textContent = 'Oponente analizando...';
                badge.className = 'clock-phase thinking';
            } else if (clockActive && state.playSeconds > 0) {
                badge.textContent = 'Tu turno · Corriendo';
                badge.className = 'clock-phase active';
            } else {
                badge.textContent = 'En pausa';
                badge.className = 'clock-phase';
            }
        }
        if (playBtn) {
            playBtn.disabled = state.playSeconds <= 0 || opponentThinking;
            playBtn.textContent = clockActive ? 'Jugando' : 'Jugar';
        }
    }

    function renderBoard(): void {
        const boardEl = document.getElementById('chessBoard');
        if (!boardEl) return;
        const html: string[] = [];
        const wKing = findKingSquare(state.board, 'w');
        const bKing = findKingSquare(state.board, 'b');
        const wInCheck = wKing && isSquareAttackedBy(state.board, wKing.r, wKing.c, 'b');
        const bInCheck = bKing && isSquareAttackedBy(state.board, bKing.r, bKing.c, 'w');

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const isLight = (r + c) % 2 === 0;
                const isSel = selectedSquare?.r === r && selectedSquare?.c === c;
                const moveObj = legalMoves.find((m) => m.r === r && m.c === c);
                const isLast = state.lastMove && ((state.lastMove.fromR === r && state.lastMove.fromC === c) || (state.lastMove.toR === r && state.lastMove.toC === c));
                const isKingCheck = (wInCheck && wKing.r === r && wKing.c === c) || (bInCheck && bKing.r === r && bKing.c === c);

                let cls = `square ${isLight ? 'light' : 'dark'}`;
                if (isLast) cls += ' last-move';
                if (isKingCheck) cls += ' in-check';
                if (isSel) cls += ' selected';
                if (moveObj) cls += moveObj.capture ? ' legal capture' : ' legal';

                const piece = state.board[r][c];
                const draggable = Boolean(piece && piece.color === state.playerSide && canPlayerMovePiece());
                html.push(`<button type="button" class="${cls}" data-r="${r}" data-c="${c}" draggable="${draggable}">${piece ? pieceSvg(piece.type, piece.color) : ''}</button>`);
            }
        }
        boardEl.innerHTML = html.join('');

        const turnEl = document.getElementById('turnStatus');
        if (turnEl) turnEl.textContent = `Tiempo disponible: ${formatPlayTime(state.playSeconds)}`;

        const hintEl = document.getElementById('boardHint');
        const sideLabel = state.playerSide === 'b' ? 'negras' : 'blancas';
        if (hintEl) {
            if (opponentThinking) hintEl.textContent = 'El oponente está analizando su movimiento...';
            else if (state.playSeconds <= 0) hintEl.textContent = 'Completa un hábito para sumar +10 segundos de jugada.';
            else if (!clockActive) hintEl.textContent = 'Pulsa Jugar para iniciar el temporizador en tu turno.';
            else if (wInCheck || bInCheck) hintEl.textContent = '¡Jaque en el tablero! Elige una pieza o arrástrala.';
            else hintEl.textContent = `Elige o arrastra una pieza ${sideLabel} hacia una casilla marcada.`;
        }
    }

    function compareHabitField(a: HabitItem, b: HabitItem, field: string, today: string): number {
        if (field === 'order') return Number(a.id || 0) - Number(b.id || 0);
        if (field === 'done') return Number(a.lastDoneDay === today) - Number(b.lastDoneDay === today);
        if (field === 'category') return String(a.category || 'Otro').localeCompare(String(b.category || 'Otro'), 'es');
        return String(a.title || '').localeCompare(String(b.title || ''), 'es');
    }

    function mergeSortHabits(items: HabitItem[], compare: (a: HabitItem, b: HabitItem) => number): HabitItem[] {
        if (items.length <= 1) return items.slice();
        const mid = Math.floor(items.length / 2);
        const left = mergeSortHabits(items.slice(0, mid), compare);
        const right = mergeSortHabits(items.slice(mid), compare);
        const merged: HabitItem[] = [];
        let i = 0;
        let j = 0;
        while (i < left.length && j < right.length) {
            merged.push(compare(left[i], right[j]) <= 0 ? left[i++] : right[j++]);
        }
        return merged.concat(left.slice(i), right.slice(j));
    }

    function getSortedHabits(today: string): HabitItem[] {
        const field = (document.getElementById('sortCriteria1') as HTMLSelectElement | null)?.value || 'order';
        const dir = (document.getElementById('sortDir1') as HTMLSelectElement | null)?.value || 'asc';
        return mergeSortHabits(state.habits, (a, b) => {
            const cmp = compareHabitField(a, b, field, today);
            return dir === 'desc' ? -cmp : cmp;
        });
    }

    function escapeHtml(str: string): string {
        return String(str).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    }

    function renderSqlReport(today: string): void {
        const container = document.getElementById('sqlReportContainer');
        if (!container) return;
        const grouped = new Map<string, { category: string; total: number; done: number }>();
        for (const h of state.habits) {
            const cat = h.category || 'Otro';
            const row = grouped.get(cat) || { category: cat, total: 0, done: 0 };
            row.total += 1;
            if (h.lastDoneDay === today) row.done += 1;
            grouped.set(cat, row);
        }
        const rows = Array.from(grouped.values()).sort((a, b) => a.category.localeCompare(b.category, 'es'));
        container.innerHTML = `<table class="sql-report-table"><thead><tr><th>Categoría</th><th>Total</th><th>Hoy</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${escapeHtml(r.category)}</td><td>${r.total}</td><td>${r.done}</td></tr>`).join('')}</tbody></table>`;
    }

    function renderHabits(): void {
        const today = todayKey();
        const doneCount = state.habits.filter((h) => h.lastDoneDay === today).length;
        const badge = document.getElementById('doneTodayBadge');
        if (badge) badge.textContent = `${doneCount}/${state.habits.length} hoy`;

        const sortedHabits = getSortedHabits(today);
        const q = ((document.getElementById('habitSearchInput') as HTMLInputElement | null)?.value || '').trim().toLowerCase();
        const visible = q ? sortedHabits.filter((h) => h.title.toLowerCase().includes(q) || h.category.toLowerCase().includes(q)) : sortedHabits;

        const listEl = document.getElementById('habitList');
        if (listEl) {
            listEl.innerHTML = visible.map((h) => {
                const done = h.lastDoneDay === today;
                return `<div class="habit-item ${done ? 'completed' : ''}" data-habit-row="${h.id}"><div class="habit-left"><button type="button" class="habit-check-btn" data-complete-id="${h.id}" ${done ? 'disabled aria-label="Completado"' : 'aria-label="Completar hábito"'}>${done ? checkSvg() : ''}</button><div><div class="habit-title">${escapeHtml(h.title)}</div><div class="habit-sub">${escapeHtml(h.category || 'Otro')} · +10 seg</div></div></div><button type="button" class="habit-remove-link" data-delete-id="${h.id}">Quitar</button></div>`;
            }).join('');
        }
        renderSqlReport(today);
    }

    function renderBanner(): void {
        const banner = document.getElementById('streakBanner');
        const statusText = document.getElementById('streakStatusText');
        if (banner && statusText) {
            if (state.streakLost) {
                banner.className = 'streak-banner lost';
                statusText.textContent = 'Pasó un día sin completar hábitos: tu racha se reinició a 0.';
            } else {
                banner.className = 'streak-banner';
                statusText.textContent = state.streak > 0
                    ? `Racha actual: ${state.streak} día(s). Si pasa un día sin completar hábitos, se reinicia a 0.`
                    : 'Completa un hábito para iniciar tu racha y ganar +10 segundos de jugada.';
            }
        }
        const streakEl = document.getElementById('streakCount');
        const turnsEl = document.getElementById('turnsPlayed');
        if (streakEl) streakEl.textContent = `${state.streak} días`;
        if (turnsEl) turnsEl.textContent = String(state.turnsPlayed);
    }

    function render(): void {
        applyThemeAndIcons();
        renderHeaderProfile();
        renderClockUI();
        renderBoard();
        renderHabits();
        renderBanner();
    }

    function openAuthModal(): void {
        const statusEl = document.getElementById('authStatusMsg');
        const logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement | null;
        if (statusEl) {
            statusEl.textContent = currentUser ? `Sesión activa: ${currentUser.username} (${currentUser.role})` : '';
            statusEl.className = currentUser ? 'auth-status ok' : 'auth-status';
        }
        if (logoutBtn) logoutBtn.hidden = !currentUser;
        const modal = document.getElementById('authModal');
        if (modal) modal.hidden = false;
        (document.getElementById('authEmailInput') as HTMLInputElement | null)?.focus();
    }

    function closeAuthModal(): void {
        const modal = document.getElementById('authModal');
        if (modal) modal.hidden = true;
    }

    async function handleAuthSubmit(e: SubmitEvent): Promise<void> {
        e.preventDefault();
        const username = ((document.getElementById('authEmailInput') as HTMLInputElement | null)?.value || '').trim();
        const password = (document.getElementById('authPassInput') as HTMLInputElement | null)?.value || '';
        const statusEl = document.getElementById('authStatusMsg');
        if (!statusEl) return;

        const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = (await res.json().catch(() => ({}))) as { user?: { username: string; role: string }; error?: string };
            if (!res.ok) {
                statusEl.textContent = data.error || `Error HTTP ${res.status}`;
                statusEl.className = 'auth-status err';
                return;
            }
            currentUser = data.user || { username, role: 'user' };
            statusEl.textContent = `Sesión iniciada como ${currentUser.username} (${currentUser.role}).`;
            statusEl.className = 'auth-status ok';
            const logoutBtn = document.getElementById('logoutBtn') as HTMLButtonElement | null;
            if (logoutBtn) logoutBtn.hidden = false;
            renderHeaderProfile();
            showToast(`Sesión activa: ${currentUser.username}`);
        } catch (err) {
            void err;
            statusEl.textContent = 'No se pudo conectar con /api/auth.';
            statusEl.className = 'auth-status err';
        }
    }

    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
        state.theme = state.theme === 'light' ? 'dark' : 'light';
        saveState();
        applyThemeAndIcons();
    });

    document.getElementById('volumeToggleBtn')?.addEventListener('click', () => {
        state.volumeEnabled = !state.volumeEnabled;
        saveState();
        applyThemeAndIcons();
        if (state.volumeEnabled) {
            playTone(660, 110, 'triangle', 0.06);
            pulseHaptic(35);
            showToast('Volumen y vibración activados.');
        } else {
            showToast('Volumen y vibración apagados.');
        }
    });

    document.getElementById('cameraToggleBtn')?.addEventListener('click', () => { void openCameraModal(); });
    document.getElementById('closeCameraModalBtn')?.addEventListener('click', closeCameraModal);
    document.getElementById('capturePhotoBtn')?.addEventListener('click', capturePhoto);

    document.getElementById('sideToggleBtn')?.addEventListener('click', () => {
        clearOpponentAnalysis();
        selectedSquare = null;
        legalMoves = [];
        state.lastMove = null;
        state.playerSide = state.playerSide === 'w' ? 'b' : 'w';
        saveState();
        render();
        showToast(state.playerSide === 'b' ? 'Ahora juegas con negras.' : 'Ahora juegas con blancas.');
        if (state.playerSide === 'b') scheduleOpponentTurn();
    });

    document.getElementById('playClockBtn')?.addEventListener('click', () => {
        if (state.playSeconds <= 0) {
            showToast('Completa un hábito para sumar +10 segundos.');
            return;
        }
        clockActive = true;
        renderClockUI();
        renderBoard();
        startClockInterval();
    });

    document.getElementById('avatarCornerBtn')?.addEventListener('click', openProfileModal);
    document.getElementById('closeProfileModalBtn')?.addEventListener('click', closeProfileModal);
    document.getElementById('cancelProfileBtn')?.addEventListener('click', closeProfileModal);
    document.getElementById('modalAvatarGrid')?.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const btn = target.closest<HTMLButtonElement>('button[data-pick-avatar]');
        if (!btn?.dataset.pickAvatar) return;
        draftAvatar = btn.dataset.pickAvatar as PieceType;
        renderModalAvatars();
    });
    document.getElementById('acceptProfileBtn')?.addEventListener('click', () => {
        const nick = ((document.getElementById('nicknameInput') as HTMLInputElement | null)?.value || '').trim();
        state.nickname = nick || 'Jugador';
        state.avatar = draftAvatar;
        saveState();
        renderHeaderProfile();
        closeProfileModal();
    });

    const boardEl = document.getElementById('chessBoard');
    boardEl?.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const sq = target.closest<HTMLButtonElement>('button[data-r]');
        if (sq) handleSquareClick(Number(sq.dataset.r), Number(sq.dataset.c));
    });
    boardEl?.addEventListener('dragstart', (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const sq = target.closest<HTMLButtonElement>('button[data-r]');
        if (!sq) return;
        const r = Number(sq.dataset.r);
        const c = Number(sq.dataset.c);
        if (state.board[r][c]?.color !== state.playerSide || !canPlayerMovePiece()) {
            e.preventDefault();
            return;
        }
        dragSource = { r, c };
        selectedSquare = { r, c };
        legalMoves = getLegalMovesFor(state.board, r, c);
        e.dataTransfer?.setData('text/plain', `${r},${c}`);
    });
    boardEl?.addEventListener('dragover', (e) => {
        e.preventDefault();
        boardEl.querySelectorAll('.square.drag-over').forEach((el) => el.classList.remove('drag-over'));
        const target = e.target;
        if (target instanceof Element) {
            target.closest('.square')?.classList.add('drag-over');
        }
    });
    boardEl?.addEventListener('drop', (e) => {
        e.preventDefault();
        boardEl.querySelectorAll('.square.drag-over').forEach((el) => el.classList.remove('drag-over'));
        const target = e.target;
        if (!(target instanceof Element)) return;
        const sq = target.closest<HTMLButtonElement>('button[data-r]');
        if (!sq || !dragSource) return;
        selectedSquare = dragSource;
        legalMoves = getLegalMovesFor(state.board, dragSource.r, dragSource.c);
        dragSource = null;
        handleSquareClick(Number(sq.dataset.r), Number(sq.dataset.c));
    });

    window.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (e.key === 'Escape') {
            closeProfileModal();
            closeAuthModal();
            closeCameraModal();
        } else if (e.key.toLowerCase() === 'r') {
            document.getElementById('resetBoardBtn')?.click();
            showToast('Tablero reiniciado (atajo R).');
        } else if (e.key.toLowerCase() === 't') {
            document.getElementById('themeToggleBtn')?.click();
            showToast('Tema cambiado (atajo T).');
        }
    });

    document.getElementById('habitForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('habitInput') as HTMLInputElement | null;
        const select = document.getElementById('habitCategorySelect') as HTMLSelectElement | null;
        const title = input?.value.trim() || '';
        if (!title || !input) return;
        state.habits.push({ id: Date.now(), title, category: select?.value || 'Otro', lastDoneDay: '' });
        input.value = '';
        saveState();
        renderHabits();
    });

    ['sortCriteria1', 'sortDir1'].forEach((id) => document.getElementById(id)?.addEventListener('change', () => renderHabits()));
    document.getElementById('habitSearchInput')?.addEventListener('input', () => renderHabits());

    document.getElementById('habitList')?.addEventListener('click', (e) => {
        const target = e.target;
        if (!(target instanceof Element)) return;
        const completeBtn = target.closest<HTMLButtonElement>('button[data-complete-id]');
        if (completeBtn) {
            const id = Number(completeBtn.dataset.completeId);
            const habit = state.habits.find((h) => h.id === id);
            const today = todayKey();
            if (!habit || habit.lastDoneDay === today) return;
            const todayNum = dayNumberFromKey(today);
            const lastNum = dayNumberFromKey(state.lastActiveDay);
            habit.lastDoneDay = today;
            state.playSeconds += 10;
            state.streakLost = false;
            if (lastNum === null || (todayNum !== null && todayNum - lastNum > 1)) state.streak = 1;
            else if (todayNum !== null && todayNum - lastNum === 1) state.streak += 1;
            state.lastActiveDay = today;
            soundHabitDone();
            saveState();
            render();
            spawnPlusTenBesideHabit(id);
            return;
        }
        const deleteBtn = target.closest<HTMLButtonElement>('button[data-delete-id]');
        if (deleteBtn) {
            state.habits = state.habits.filter((h) => h.id !== Number(deleteBtn.dataset.deleteId));
            saveState();
            renderHabits();
        }
    });

    document.getElementById('resetBoardBtn')?.addEventListener('click', () => {
        clearOpponentAnalysis();
        clockActive = false;
        stopClockInterval();
        state.board = createInitialBoard();
        state.lastMove = null;
        selectedSquare = null;
        legalMoves = [];
        saveState();
        render();
        if (state.playerSide === 'b') scheduleOpponentTurn();
    });

    document.getElementById('resetAllBtn')?.addEventListener('click', () => {
        clearOpponentAnalysis();
        clockActive = false;
        stopClockInterval();
        closeProfileModal();
        closeCameraModal();
        try {
            window.localStorage?.removeItem(STORAGE_KEY);
        } catch (err) {
            void err;
        }
        state = defaultState();
        draftAvatar = state.avatar;
        selectedSquare = null;
        legalMoves = [];
        saveState();
        render();
    });

    document.getElementById('authOpenBtn')?.addEventListener('click', openAuthModal);
    document.getElementById('closeAuthModalBtn')?.addEventListener('click', closeAuthModal);
    document.getElementById('tabLoginBtn')?.addEventListener('click', () => {
        authMode = 'login';
        document.getElementById('tabLoginBtn')?.classList.add('active');
        document.getElementById('tabRegisterBtn')?.classList.remove('active');
        const btn = document.getElementById('authSubmitBtn');
        if (btn) btn.textContent = 'Entrar';
    });
    document.getElementById('tabRegisterBtn')?.addEventListener('click', () => {
        authMode = 'register';
        document.getElementById('tabRegisterBtn')?.classList.add('active');
        document.getElementById('tabLoginBtn')?.classList.remove('active');
        const btn = document.getElementById('authSubmitBtn');
        if (btn) btn.textContent = 'Crear cuenta';
    });
    document.getElementById('authForm')?.addEventListener('submit', (e) => { void handleAuthSubmit(e as SubmitEvent); });
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch((err) => { void err; });
        currentUser = null;
        renderHeaderProfile();
        closeAuthModal();
        showToast('Sesión cerrada.');
    });

    if (broadcastChannel) {
        broadcastChannel.onmessage = () => {
            state = loadState();
            render();
        };
    }
    window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
            state = loadState();
            render();
        }
    });

    render();
})();