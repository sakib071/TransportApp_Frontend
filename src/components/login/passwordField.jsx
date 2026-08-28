import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function PasswordInput({ password, setPassword }) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="field w-full">
            <label htmlFor="password" className="block mb-1 font-medium">
                Password
            </label>
            <div className="flex items-center w-full border rounded-lg px-4 focus-within:ring-2 focus-within:ring-violet-500">
                <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="flex-1 min-w-0 py-2 outline-none border-none bg-transparent"
                />
                <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="flex items-center justify-center text-gray-600 hover:text-violet-600"
                >
                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                </button>
            </div>
        </div>
    );
}