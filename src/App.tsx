import React, { useState, useEffect, useRef } from "react";

interface TaskTimer {
    id: string;
    title: string;
    time: number;
    isActive: boolean;
}

export default function App() {
    // 状態管理
    const [newTitle, setNewTitle] = useState<string>("");
    // 初期値はローカルストレージから読み込み
    const [timers, setTimers] = useState<TaskTimer[]>(() => {
        const saved = localStorage.getItem("bird-watch-timers");
        return saved ? JSON.parse(saved) : [];
    });

    // タイマーを1秒ごとに管理するためのuseRef
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // データが変わるたびに保存
    useEffect(() => {
        localStorage.setItem("bird-watch-timers", JSON.stringify(timers));
    }, [timers]);

    // タイマーを一括で駆動させる（setInterval）
    useEffect(() => {
        const hasActiveTimer = timers.some((t) => t.isActive);

        if (hasActiveTimer && !intervalRef.current) {
            intervalRef.current = setInterval(() => {
                setTimers((prevTimers) =>
                    prevTimers.map((timer) =>
                        timer.isActive
                            ? { ...timer, time: timer.time + 1 }
                            : timer,
                    ),
                );
            }, 1000);
        } else if (!hasActiveTimer && intervalRef.current) {
            // 動いているタイマーがゼロになったら停止
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        // クリーンアップ処理
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [timers]);

    // 新しいタスクを追加する
    const handleCreateTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) return;

        const newTimer: TaskTimer = {
            id: crypto.randomUUID(), // 一意のIDを生成
            title: newTitle,
            time: 0,
            isActive: false,
        };

        setTimers([...timers, newTimer]);
        setNewTitle("");
    };

    const toggleTimer = (id: string) => {
        setTimers((prev) =>
            prev.map((t) =>
                t.id === id ? { ...t, isActive: !t.isActive } : t,
            ),
        );
    };

    const resetTimer = (id: string) => {
        setTimers((prev) =>
            prev.map((t) =>
                t.id === id ? { ...t, time: 0, isActive: false } : t,
            ),
        );
    };

    const deleteTimer = (id: string) => {
        setTimers((prev) => prev.filter((t) => t.id !== id));
    };

    // 時間を表示用にフォーマット
    const formatTime = (totalSeconds: number) => {
        const hrs = Math.floor(totalSeconds / 3600);
        const mins = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;

        const pad = (num: number) => String(num).padStart(2, "0");
        return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
    };

    // 本日の合計時間
    const totalSecondsAllTasks = timers.reduce((sum, t) => sum + t.time, 0);

    return (
        <div style={styles.container}>
            {/* 画面中央にコンテンツを収めるためのメインラッパー */}
            <div style={styles.appBlock}>
                <header style={styles.header}>
                    <h1 style={styles.mainTitle}>ストップウォッチタイマー</h1>
                    <p style={styles.totalDisplay}>
                        本日の合計時間：
                        <span style={styles.totalTime}>
                            {formatTime(totalSecondsAllTasks)}
                        </span>
                    </p>
                </header>

                {/* 新規タスク追加フォーム */}
                <form onSubmit={handleCreateTask} style={styles.form}>
                    <input
                        type="text"
                        placeholder="タスク名を入力（例：読書、Rust学習）"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        style={styles.input}
                    />
                    <button type="submit" style={styles.createButton}>
                        タスク作成
                    </button>
                </form>

                {/* タスク一覧 */}
                <div style={styles.timerGrid}>
                    {timers.length === 0 ? (
                        <p style={styles.emptyText}>
                            タスクがありません。新しく作成してください。
                        </p>
                    ) : (
                        timers.map((timer) => (
                            <div key={timer.id} style={styles.card}>
                                <h3 style={styles.cardTitle}>{timer.title}</h3>
                                <div style={styles.timeDisplay}>
                                    {formatTime(timer.time)}
                                </div>

                                <div style={styles.buttonGroup}>
                                    <button
                                        onClick={() => toggleTimer(timer.id)}
                                        style={{
                                            ...styles.button,
                                            ...(timer.isActive
                                                ? styles.btnPause
                                                : styles.btnStart),
                                        }}
                                    >
                                        {timer.isActive ? "一時停止" : "開始"}
                                    </button>
                                    <button
                                        onClick={() => resetTimer(timer.id)}
                                        style={{
                                            ...styles.button,
                                            ...styles.btnReset,
                                        }}
                                    >
                                        リセット
                                    </button>
                                    <button
                                        onClick={() => deleteTimer(timer.id)}
                                        style={{
                                            ...styles.button,
                                            ...styles.btnDelete,
                                        }}
                                    >
                                        削除
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    container: {
        minHeight: "100vh",
        backgroundColor: "#121212",
        color: "#FFFFFF",
        fontFamily: "sans-serif",
        padding: "2rem 1rem",
        boxSizing: "border-box",
    },
    appBlock: {
        maxWidth: "800px",
        margin: "0 auto",
        width: "100%",
    },
    header: {
        borderBottom: "2px solid #333333",
        paddingBottom: "1.5rem",
        marginBottom: "2rem",
        textAlign: "left",
    },
    mainTitle: {
        display: "block",
        textAlign: "center",
        fontSize: "2rem",
        margin: 0,
        color: "#00FF66",
    },
    totalDisplay: {
        display: "block",
        textAlign: "center",
        fontSize: "1.2rem",
        marginTop: "0.5rem",
        color: "#B3B3B3",
    },
    totalTime: {
        fontSize: "1.5rem",
        fontWeight: "bold",
        color: "#00E5FF",
        marginLeft: "0.5rem",
    },
    form: {
        display: "flex",
        gap: "0.75rem",
        marginBottom: "2.5rem",
        width: "100%",
    },
    input: {
        flex: 1,
        padding: "0.8rem",
        fontSize: "1rem",
        borderRadius: "6px",
        border: "2px solid #444444",
        backgroundColor: "#1E1E1E",
        color: "#FFFFFF",
        outline: "none",
    },
    createButton: {
        padding: "0.8rem 1.5rem",
        fontSize: "1rem",
        fontWeight: "bold",
        borderRadius: "6px",
        border: "none",
        backgroundColor: "#00FF66",
        color: "#121212",
        cursor: "pointer",
        whiteSpace: "nowrap",
    },
    timerGrid: {
        display: "grid",
        gap: "1.5rem",
        width: "100%",
    },
    emptyText: {
        color: "#666666",
        fontStyle: "italic",
        gridColumn: "1 / -1",
        textAlign: "center",
        padding: "2rem 0",
    },
    card: {
        backgroundColor: "#1E1E1E",
        width: "100%",
        border: "2px solid #333333",
        borderRadius: "10px",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxShadow: "0 4px 6px rgba(0,0,0,0.3)",
    },
    cardTitle: {
        fontSize: "1.2rem",
        margin: "0 0 1rem 0",
        color: "#FFFFFF",
        alignSelf: "flex-start",
        borderLeft: "4px solid #00FF66",
        paddingLeft: "0.5rem",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        width: "100%",
    },
    timeDisplay: {
        fontSize: "2.3rem",
        fontWeight: "bold",
        fontFamily: "monospace",
        margin: "1rem 0",
        color: "#FFFFFF",
        letterSpacing: "1px",
    },
    buttonGroup: {
        display: "flex",
        gap: "0.5rem",
        width: "100%",
        marginTop: "auto",
    },
    button: {
        flex: 1,
        padding: "0.6rem 0.3rem",
        fontSize: "0.85rem",
        fontWeight: "bold",
        borderRadius: "4px",
        border: "none",
        cursor: "pointer",
        textAlign: "center",
        transition: "background-color 0.2s",
    },
    btnStart: {
        backgroundColor: "#00E5FF",
        color: "#121212",
    },
    btnPause: {
        backgroundColor: "#FFB300",
        color: "#121212",
    },
    btnReset: {
        backgroundColor: "#555555",
        color: "#FFFFFF",
    },
    btnDelete: {
        backgroundColor: "#FF3333",
        color: "#FFFFFF",
    },
};
