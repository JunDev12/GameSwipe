import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  Save,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import { userService } from '../services/userService';
import { gameService } from '../services/gameService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { updateLocalUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [accountForm, setAccountForm] = useState({ username: '', email: '' });
  const [savingAccount, setSavingAccount] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const [resetting, setResetting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    userService
      .getProfile()
      .then((res) => {
        setProfile(res.profile);
        setAccountForm({
          username: res.profile.username,
          email: res.profile.email,
        });
      })
      .catch((err) => toast.error(err.message || 'Could not load profile.'))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSaveAccount = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const res = await userService.updateProfile({
        username: accountForm.username,
        email: accountForm.email,
      });
      setProfile((prev) => ({ ...prev, ...res.user }));
      updateLocalUser(res.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await userService.updateProfile({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleResetRecommendations = async () => {
    setResetting(true);
    try {
      await gameService.refreshRecommendations();
      toast.success('Recommendations reset! Fresh cycle ready in Discover.');
    } catch (err) {
      toast.error(err.message || 'Could not reset recommendations.');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userService.deleteAccount();
      await logout();
      toast.info('Your account has been permanently deleted.');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Could not delete account.');
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        <Sidebar />

        <main className="flex-1 max-w-3xl space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Profile &amp; Settings</h1>
            <p className="text-sm text-slate-400 mt-1">
              Manage your account details, security, and discovery preferences.
            </p>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading profile..." />
          ) : (
            <>
              {/* Account Overview */}
              <section className="glass-panel p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center text-2xl font-bold text-white shadow-glow">
                    {(profile?.username || 'G')[0].toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">{profile?.username}</h2>
                    <p className="text-sm text-slate-400">{profile?.email}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {profile?.stats?.totalLiked ?? 0} liked ·{' '}
                      {profile?.stats?.totalInteractions ?? 0} swipes · Cycle #
                      {profile?.discoveryCycle ?? 1}
                    </p>
                  </div>
                </div>
                <button onClick={handleLogout} className="btn-secondary text-sm">
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </section>

              {/* Update Username & Email */}
              <section className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Account Details</h2>
                <form onSubmit={handleSaveAccount} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Username
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          minLength={3}
                          value={accountForm.username}
                          onChange={(e) =>
                            setAccountForm((p) => ({ ...p, username: e.target.value }))
                          }
                          className="input-field !pl-10"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Email
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={accountForm.email}
                          onChange={(e) =>
                            setAccountForm((p) => ({ ...p, email: e.target.value }))
                          }
                          className="input-field !pl-10"
                        />
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={savingAccount} className="btn-primary text-sm">
                    <Save className="w-4 h-4" />
                    {savingAccount ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </section>

              {/* Change Password */}
              <section className="glass-panel p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Current Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                        }
                        className="input-field !pl-10"
                      />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                        }
                        placeholder="Min 8 chars, letter & number"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1.5">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordForm.confirmNewPassword}
                        onChange={(e) =>
                          setPasswordForm((p) => ({ ...p, confirmNewPassword: e.target.value }))
                        }
                        className="input-field"
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={savingPassword} className="btn-secondary text-sm">
                    <Lock className="w-4 h-4" />
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </section>

              {/* Discovery Controls */}
              <section className="glass-panel p-6 space-y-4">
                <h2 className="text-lg font-semibold text-white">Discovery &amp; Preferences</h2>
                <div className="flex flex-wrap gap-3">
                  <Link to="/preferences" className="btn-secondary text-sm">
                    <SlidersHorizontal className="w-4 h-4" />
                    Edit Gaming Preferences
                  </Link>
                  <button
                    onClick={handleResetRecommendations}
                    disabled={resetting}
                    className="btn-secondary text-sm"
                  >
                    <RefreshCw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
                    {resetting ? 'Resetting...' : 'Reset Recommendations'}
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Resetting recommendations starts a new discovery cycle and pulls fresh matches
                  without deleting any of your liked games.
                </p>
              </section>

              {/* Danger Zone */}
              <section className="glass-panel p-6 border-rose-500/30 bg-rose-950/15">
                <h2 className="text-lg font-semibold text-rose-200">Danger Zone</h2>
                <p className="text-sm text-slate-400 mt-1 mb-4">
                  Permanently delete your account, preferences, swipe history, and liked games
                  collection. This action cannot be undone.
                </p>
                <button onClick={() => setDeleteDialogOpen(true)} className="btn-danger text-sm">
                  <Trash2 className="w-4 h-4" />
                  Delete Account
                </button>
              </section>
            </>
          )}
        </main>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Delete your GameSwipe account?"
        message="This permanently removes your profile, gaming preferences, interaction history, and all saved liked games. This cannot be undone."
        confirmLabel="Delete Forever"
        loading={deleting}
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  );
}
