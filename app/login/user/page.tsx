'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Swal from "sweetalert2";
import Lottie from 'lottie-react';
import loadingAnim from '@/public/animations/loading.json';

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [btnMasuk, setBtnMasuk] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    setError("");
    setBtnMasuk(true);
    try {
    const res = await axios.post("/api/user/login/", { username, password });
        if (res?.data?.success === true) {
          await new Promise(res => setTimeout(res, 2000));
          Swal.fire({
            position: "top-end",
            icon: "success",
            title: `Welcome ${username} !`,
            showConfirmButton: false,
            timer: 1000,
            toast: true,
          }).then(()=>{
            router.push('/dashboard');
            setBtnMasuk(false);
          });
        }
    } catch (err: any) {
        setBtnMasuk(false);
        Swal.fire({
          icon: "error",
          title: "Login Gagal",
          text: err.response?.data?.message || "Your IP Addess has been Blocked!",
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          setError(err.response?.data?.message || "Your IP Addess has been Blocked!");
        });
    }
  };

  if (btnMasuk) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 text-white">
        <Lottie animationData={loadingAnim} loop className="w-100 h-100" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-100 dark:bg-gray-900 p-6">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md w-full max-w-md">
          <h2 className="text-2xl font-semibold mb-6 text-gray-900 dark:text-gray-100">
            Wayae madep...
          </h2>
          <input
            autoComplete="username"
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value.toUpperCase())}
            className="w-full mb-4 p-3 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          <input
            autoComplete="current-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 p-3 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          {error && (
            <p className="text-red-600 mb-4 text-sm">{error}</p>
          )}
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded transition"
          >
            {btnMasuk ? 'Loading...' : 'Masuk'}
          </button>
        </div>
      </div>
  );
}
