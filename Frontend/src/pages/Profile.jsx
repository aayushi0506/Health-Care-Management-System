import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api, { errorMessage } from "../api";
import Alert from "../components/Alert";
import PasswordInput from "../components/PasswordInput";
import { SPECIALIZATIONS } from "../specializations";

export default function Profile() {
  const { setUser } = useOutletContext();
  const role = sessionStorage.getItem("role");
  const isDoctor = role === "doctor";

  const [profile, setProfile] = useState({ name: "", email: "", specialization: "" });
  const [loaded, setLoaded] = useState(false);
  const [profileMsg, setProfileMsg] = useState({ kind: "", text: "" });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState({ kind: "", text: "" });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => {
        const u = res.data.user;
        setProfile({ name: u.name, email: u.email, specialization: u.specialization || "General Physician" });
        setLoaded(true);
      })
      .catch((err) => setProfileMsg({ kind: "error", text: errorMessage(err, "Could not load your profile") }));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ kind: "", text: "" });
    if (!profile.name.trim()) return setProfileMsg({ kind: "error", text: "Please enter your name" });
    setSavingProfile(true);
    try {
      const body = { name: profile.name };
      if (isDoctor) body.specialization = profile.specialization;
      const { data } = await api.patch("/auth/me", body);
      // The name lives inside the login token, so store the fresh one
      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("name", data.user.name);
      setUser({ role: data.user.role, email: data.user.email, name: data.user.name });
      setProfile((p) => ({ ...p, name: data.user.name }));
      setProfileMsg({ kind: "success", text: "Profile saved." });
    } catch (err) {
      setProfileMsg({ kind: "error", text: errorMessage(err, "Could not save your profile") });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setPwMsg({ kind: "", text: "" });
    if (!pw.currentPassword || !pw.newPassword) return setPwMsg({ kind: "error", text: "Fill in all password fields" });
    if (pw.newPassword.length < 8) return setPwMsg({ kind: "error", text: "New password must be at least 8 characters" });
    if (pw.newPassword !== pw.confirm) return setPwMsg({ kind: "error", text: "The new passwords do not match" });
    setSavingPw(true);
    try {
      await api.put("/auth/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setPwMsg({ kind: "success", text: "Password changed." });
    } catch (err) {
      setPwMsg({ kind: "error", text: errorMessage(err, "Could not change the password") });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="space-y-8 max-w-xl">
      <h1 className="text-3xl">Profile</h1>

      <section className="card !p-5 sm:!p-6">
        <h2 className="text-2xl mb-5">Your details</h2>
        <form onSubmit={saveProfile} className="space-y-4">
          <Alert kind={profileMsg.kind || "error"}>{profileMsg.text}</Alert>
          <div>
            <label htmlFor="p-name" className="block text-sm text-ink/60 mb-1">Full name</label>
            <input id="p-name" className="input" value={profile.name} maxLength={100} disabled={!loaded}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          </div>
          <div>
            <label htmlFor="p-email" className="block text-sm text-ink/60 mb-1">Email (cannot be changed)</label>
            <input id="p-email" className="input" value={profile.email} disabled />
          </div>
          {isDoctor && (
            <div>
              <label htmlFor="p-spec" className="block text-sm text-ink/60 mb-1">What kind of doctor are you?</label>
              <select id="p-spec" className="input" value={profile.specialization} disabled={!loaded}
                onChange={(e) => setProfile({ ...profile, specialization: e.target.value })}>
                {SPECIALIZATIONS.map((sp) => <option key={sp} value={sp}>{sp}</option>)}
              </select>
              <p className="text-xs text-ink/60 mt-1">Patients use this to find you when booking.</p>
            </div>
          )}
          <button disabled={savingProfile || !loaded} className="btn-primary">
            {savingProfile ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>

      <section className="card !p-5 sm:!p-6">
        <h2 className="text-2xl mb-5">Change password</h2>
        <form onSubmit={savePassword} className="space-y-4">
          <Alert kind={pwMsg.kind || "error"}>{pwMsg.text}</Alert>
          <PasswordInput placeholder="Current password" autoComplete="current-password" value={pw.currentPassword}
            onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          <PasswordInput placeholder="New password (min 8 characters)" autoComplete="new-password" value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          <PasswordInput placeholder="Repeat new password" autoComplete="new-password" value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          <button disabled={savingPw} className="btn-primary">{savingPw ? "Changing..." : "Change password"}</button>
        </form>
      </section>
    </div>
  );
}
