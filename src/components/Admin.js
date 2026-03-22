import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
    collection,
    getDocs,
    deleteDoc,
    doc,
} from "firebase/firestore";

const Admin = () => {
    const [users, setUsers] = useState([]);

    // 🔄 LOAD DATA
    const fetchData = async () => {
        try {
            const snapshot = await getDocs(collection(db, "pasapoarteCivice"));

            const data = snapshot.docs.map((d) => ({
                id: d.id,
                ...d.data(),
            }));

            setUsers(data);
        } catch (err) {
            console.error("Eroare la încărcare:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ❌ DELETE ONE
    const deleteUser = async (id) => {
        try {
            await deleteDoc(doc(db, "pasapoarteCivice", id));
            fetchData();
        } catch (err) {
            console.error("Eroare delete:", err);
        }
    };

    // 💣 DELETE ALL
    const deleteAll = async () => {
        if (!window.confirm("Sigur vrei să ștergi TOT?")) return;

        try {
            const snapshot = await getDocs(collection(db, "pasapoarteCivice"));

            await Promise.all(
                snapshot.docs.map((d) =>
                    deleteDoc(doc(db, "pasapoarteCivice", d.id))
                )
            );

            fetchData();
        } catch (err) {
            console.error("Eroare delete all:", err);
        }
    };

    // ✂️ LIMIT TEXT 100 CHAR
    const truncateText = (text, maxLength = 100) => {
        if (!text) return "";

        const str = String(text);

        return str.length > maxLength
            ? str.slice(0, maxLength) + "..."
            : str;
    };

    return (
        <div className="min-h-screen bg-[#0B0F2A] text-white p-6">

            <h1 className="text-3xl font-light tracking-widest text-center mb-8">
                Admin Panel
            </h1>

            {/* BUTTONS */}
            <div className="flex justify-center gap-4 mb-8">

                <button
                    onClick={fetchData}
                    className="px-5 py-2 rounded-lg bg-blue-600/80 hover:bg-blue-500 transition text-sm"
                >
                    Încarcă datele
                </button>

                <button
                    onClick={deleteAll}
                    className="px-5 py-2 rounded-lg bg-red-600/80 hover:bg-red-500 transition text-sm"
                >
                    Șterge TOT
                </button>

            </div>

            {/* USERS */}
            <div className="grid md:grid-cols-2 gap-6">

                {users.length === 0 && (
                    <p className="text-center text-white/50 col-span-2">
                        Nu există date
                    </p>
                )}

                {users.map((item) => (
                    <div
                        key={item.id}
                        className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl shadow-lg hover:shadow-2xl transition"
                    >
                        <h2 className="text-sm uppercase tracking-widest text-white/40 mb-4">
                            User
                        </h2>

                        {/* DATA */}
                        <div className="space-y-2 text-sm break-words">
                            {Object.entries(item).map(([key, value]) => {
                                let displayValue = value;

                                if (value && value.seconds) {
                                    displayValue = new Date(
                                        value.seconds * 1000
                                    ).toLocaleString();
                                } else if (typeof value === "object") {
                                    displayValue = JSON.stringify(value);
                                }

                                return (
                                    <p
                                        key={key}
                                        className="flex justify-between gap-4"
                                    >
                                        <span className="text-white/40">
                                            {key}:
                                        </span>

                                        <span
                                            className="text-white text-right max-w-[60%]"
                                            title={displayValue}
                                        >
                                            {truncateText(displayValue, 100)}
                                        </span>
                                    </p>
                                );
                            })}
                        </div>

                        {/* DELETE */}
                        <div className="mt-5 flex justify-end">
                            <button
                                onClick={() => deleteUser(item.id)}
                                className="text-xs px-4 py-1 rounded-md bg-white/10 hover:bg-white/20 transition"
                            >
                                Șterge
                            </button>
                        </div>
                    </div>
                ))}

            </div>
        </div>
    );
};

export default Admin;