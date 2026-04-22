"use client";

import React, { useEffect, useState } from "react";
import { TrashIcon, PlusIcon } from "@heroicons/react/24/outline";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import axios from "axios";
import { EditIcon, Settings, Settings2Icon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "../ui/button";
import { DialogHeader, DialogFooter, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { showLoadingSwal, closeSwal } from "./base/Loading";

const MySwal = withReactContent(Swal);

export default function UserTable() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  //dialog edit network
  const [open, setOpen] = useState(false);
  const [global, setGlob] = useState("");
  const [globalCountry, setGlobCountry] = useState("US,DE,AU");
  const [imo, setImo] = useState("");
  const [trafee, setTrafee] = useState("");
  const [lospollos, setLospollos] = useState("");

  const handleSaveNetwork = async () => {
    //console.log({ imo, tr: trafee, los: lospollos });
    setOpen(false);
    showLoadingSwal("Menyimpan...");
    Promise.all([
      axios.post("/api/edit.smartlink", { network: "GLB", url: global, allowed: globalCountry }),
      axios.post("/api/edit.smartlink", { network: "IMO", url: imo }),
      axios.post("/api/edit.smartlink", { network: "TF", url: trafee }),
      axios.post("/api/edit.smartlink", { network: "LP", url: lospollos }),
    ]);
    await new Promise((r) => setTimeout(r, 3000)); //tunggu 3 detik
    closeSwal();
    //Swal.fire("Berhasil", "Network smartlink diperbarui", "success");
    Swal.fire({
      title: "Berhasil",
      text: "Network smartlink diperbarui",
      icon: "success",
      timer: 1000,
      showConfirmButton: false,
    });
  };

  const paginatedUsers = users.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(users.length / itemsPerPage);


  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/users?role=member");
      setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // get network smartlink yang tersimpan
  useEffect(() => {
    const fetchNetwork = async () => {
      try {
        const res = await axios.get("/api/edit.smartlink");
        const data = res.data;
        data.forEach((item: any) => {
          if (item.network === "GLB") {
            setGlob(item.url);
            setGlobCountry(item.allowed);
          }
          else if (item.network === "IMO") setImo(item.url);
          else if (item.network === "TF") setTrafee(item.url);
          else if (item.network === "LP") setLospollos(item.url);
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchNetwork();
  }, []);

  const handleCreate = async () => {
    const { value: formValues } = await MySwal.fire({
      title: "Tambah User",
      html:
        '<input id="swal-username" class="swal2-input" placeholder="Username">' +
        '<input id="swal-password" type="password" class="swal2-input" placeholder="Password">',
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: "Batal",
      preConfirm: () => {
        const username = (document.getElementById("swal-username") as HTMLInputElement).value.toUpperCase();
        const password = (document.getElementById("swal-password") as HTMLInputElement).value;
        if (!username || !password) {
          Swal.showValidationMessage("Username dan Password wajib diisi");
          return;
        }
        return { username, password };
      },
    });

    if (formValues) {
      try {
        await axios.post("/api/create.user/", {
          ...formValues
        });
        Swal.fire("Berhasil", "User berhasil ditambahkan", "success");
        fetchUsers();
      } catch (err: any) {
        Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan", "error");
      }
    }
  };

  const handleEdit = async (user: any) => {
    const { value: formValues } = await MySwal.fire({
      title: `Edit ${user.username}`,
      html:
        `<input id="swal-username" class="swal2-input" value="${user.username}" placeholder="Username">` +
        '<input id="swal-password" type="password" class="swal2-input" placeholder="Password (opsional)">',
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: "Batal",
      preConfirm: () => {
        const username = (document.getElementById("swal-username") as HTMLInputElement).value;
        const password = (document.getElementById("swal-password") as HTMLInputElement).value;
        if (!username) {
          Swal.showValidationMessage("Username wajib diisi");
          return;
        }
        return { username, password };
      },
    });

    if (formValues) {
      try {
        await axios.post(`/api/edit.user/`, {
          id: user.id,
          ...formValues
        });
        Swal.fire("Berhasil", "User diperbarui", "success");
        fetchUsers();
      } catch (err: any) {
        Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan", "error");
      }
    }
  };

  const handleDelete = async (user: any) => {
    const result = await Swal.fire({
      title: `Hapus ${user.username}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Ya, hapus!",
    });

    if (result.isConfirmed) {
      try {
        await axios.post(`/api/delete.user`, { id: user.id });
        Swal.fire("Dihapus!", "User telah dihapus.", "success");
        fetchUsers();
      } catch (err: any) {
        Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan", "error");
      }
    }
  };

  // const handleQuote = async () => {
  //   const { value: formValues } = await MySwal.fire({
  //     title: "Quote Realtime",
  //     html: `
  //     <label for="toggleSwitch" class="switch">Aktifkan quote</label>
  //     <input type="checkbox" id="toggleSwitch">
  //     <br>
  //     <input id="swal-quote" type="text" class="swal2-input" placeholder="kata-kata hari ini">
  //     `,
  //     focusConfirm: false,
  //     showCancelButton: true,
  //     cancelButtonText: "Batal",
  //     confirmButtonText: "Simpan",
  //     preConfirm: () => {
  //       const isSwitchOn = (document.getElementById('toggleSwitch') as HTMLInputElement).checked;
  //       const inputValue = (document.getElementById('userInput') as HTMLInputElement).value;
  //       if (isSwitchOn && inputValue === '') {
  //           Swal.showValidationMessage('kata-kata harus diisi jika diaktifkan!');
  //       }
  //       return { isSwitchOn, inputValue };
  //     },
  //   });
  //   if (formValues) {
  //     try {
  //       showLoadingSwal("Menyimpan...");
  //       await axios.post("/api/change.password", { ...formValues });
  //       closeSwal();
  //       Swal.fire("Berhasil", "Password realtime diperbarui", "success");
  //     } catch (err: any) {
  //       closeSwal();
  //       Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan", "error");
  //     }
  //   }
  // };

  const handleChangeRealtimePassword = async () => {
    const { value: password } = await MySwal.fire({
      title: "Ganti Password Realtime",
      html: '<input id="swal-password" type="text" class="swal2-input" placeholder="Password baru">',
      focusConfirm: false,
      showCancelButton: true,
      cancelButtonText: "Batal",
      preConfirm: () => {
        const password = (document.getElementById("swal-password") as HTMLInputElement).value;
        if (!password) {
          Swal.showValidationMessage("Password wajib diisi");
          return;
        }
        return password;
      },
    });
    if (password) {
      try {
        showLoadingSwal("Menyimpan...");
        await axios.post("/api/change.password", { password });
        closeSwal();
        Swal.fire("Berhasil", "Password realtime diperbarui", "success");
      } catch (err: any) {
        closeSwal();
        Swal.fire("Gagal", err.response?.data?.message || "Terjadi kesalahan", "error");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-700 dark:text-gray-300">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-x-auto">

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        {/* jumlah user */}
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
          List Member ({users.length})
        </h2>

        {/* tombol aksi */}
        <div className="flex gap-2">
          {/* Tambah User */}
          <Button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white h-10 px-4"
          >
            <PlusIcon className="w-5 h-5" /> Tambah User
          </Button>

          {/* Edit Network */}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white h-10 px-4">
                <EditIcon className="w-5 h-5" /> Edit Network
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[650px] bg-clip-padding backdrop-filter backdrop-blur-lg bg-opacity-60 border border-gray-200 dark:border-gray-700 shadow-lg">
                <DialogTitle><center>Edit Network Smartlink</center></DialogTitle>
              <DialogHeader>
                <DialogDescription className="text-sm text-white margin-top: -0.5rem;">
                  {`{user}`} untuk tracker_id, sub_id. (nama user)
                </DialogDescription>
                <DialogDescription className="text-sm text-white margin-top: -0.5rem;">
                  {`{leads}`} untuk click_id, cuid. (click id, lead id, click unique id)
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2 py-7 bg-blend-lighten dark:bg-blend-hard-light rounded-md">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="glob" className="text-right">Global</Label>
                    <Input id="glob" value={global} onChange={(e) => setGlob(e.target.value)} className="col-span-3 text-black dark:text-white font-mono" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="globCountry" className="text-right">Global Country: </Label>
                    <Input id="globCountry" value={globalCountry} onChange={(e) => setGlobCountry(e.target.value)} className="col-span-3 text-black dark:text-white font-mono" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="imo" className="text-right">IMonetizeIt</Label>
                    <Input id="imo" value={imo} onChange={(e) => setImo(e.target.value)} className="col-span-3 text-black dark:text-white font-mono" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="trafee" className="text-right">Trafee</Label>
                    <Input id="trafee" value={trafee} onChange={(e) => setTrafee(e.target.value)} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="lospollos" className="text-right">Lospollos</Label>
                    <Input id="lospollos" value={lospollos} onChange={(e) => setLospollos(e.target.value)} className="col-span-3" />
                  </div>
              </div>
              <DialogFooter className="space-x-1">
                <Button onClick={()=>setOpen(false)} className="bg-red-400 hover:bg-red-600">
                  Cancel
                </Button>
                <Button onClick={handleSaveNetwork} className="bg-blue-600 hover:bg-blue-700">
                  Simpan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Quote Realtime */}
          {/* <Button
            onClick={handleQuote}
            className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white h-10 px-4"
          >
            <Settings2Icon className="w-5 h-5" /> Quote Realtime
          </Button> */}

          {/* Ganti Pass Realtime */}
          <Button
            onClick={handleChangeRealtimePassword}
            className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white h-10 px-4"
          >
            <Settings className="w-5 h-5" /> Password Realtime
          </Button>
        </div>

      </div>

      {/* Table List User */}
      <table className="min-w-full table-auto border-collapse">
        <thead>
          <tr className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white uppercase text-sm tracking-wider rounded-t-lg">
            <th className="px-6 py-3 text-left">Username</th>
            <th className="px-6 py-3 text-left">Role</th>
            <th className="px-6 py-3 text-left">Created At</th>
            <th className="px-6 py-3 text-center">Action</th>
          </tr>
        </thead>
        <tbody>
          {paginatedUsers.map((u, idx) => (
            <tr
              key={u.id}
              className={`transition-shadow duration-300 hover:shadow-md ${
                idx % 2 === 0 ? "bg-gray-50 dark:bg-gray-800" : "bg-white dark:bg-gray-900"
              }`}
            >
              <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-800 dark:text-gray-200">
                {u.username.toUpperCase()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">{u.role}</td>
              <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-400">
                {u.createdAt?.seconds
                  ? new Date(u.createdAt.seconds * 1000).toLocaleString()
                  : "-"}
              </td>
              <td className="px-6 py-4 text-center space-x-4">
                <button
                  aria-label={`Edit ${u.username}`}
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                  onClick={() => handleEdit(u)}
                >
                  <EditIcon className="w-6 h-6 inline" />
                </button>
                <button
                  aria-label={`Delete ${u.username}`}
                  className="text-red-600 hover:text-red-800 transition-colors"
                  onClick={() => handleDelete(u)}
                >
                  <TrashIcon className="w-6 h-6 inline" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* Pagination */}
      <div className="flex justify-between items-center mt-4">
        <div className="text-gray-700 dark:text-gray-300">
          Halaman {currentPage} dari {totalPages}
        </div>
        <div className="inline-flex shadow-sm rounded-md overflow-hidden border border-gray-300 dark:border-gray-600">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className={`px-4 py-2 text-sm font-medium ${
              currentPage === 1
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
                : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-white"
            }`}
          >
            ← Sebelumnya
          </button>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className={`px-4 py-2 text-sm font-medium border-l border-gray-300 dark:border-gray-600 ${
              currentPage === totalPages
                ? "bg-gray-100 dark:bg-gray-800 text-gray-400 cursor-not-allowed"
                : "bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-white"
            }`}
          >
            Berikutnya →
          </button>
        </div>
      </div>
    </div>
  );
}
