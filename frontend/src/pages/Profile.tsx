import { useEffect, useState } from 'react';
import { userApi } from '../api/user';
import { useAuth } from '../context/AuthContext';
import type { Address } from '../types';

export default function Profile() {
  const { user, refetch } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [tab, setTab] = useState<'info' | 'kyc' | 'addresses'>('info');

  // Profile form
  const [profileForm, setProfileForm] = useState({
    username: user?.username ?? '',
    email: user?.email ?? '',
    phonenumber: user?.phonenumber ?? '',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // KYC
  const [kycForm, setKycForm] = useState({ idCardUrl: '', selfieUrl: '' });
  const [kycMsg, setKycMsg] = useState('');
  const [kycErr, setKycErr] = useState('');
  const [submittingKyc, setSubmittingKyc] = useState(false);

  // Address
  const [addrForm, setAddrForm] = useState({
    houseNumber: '', village: '', alley: '', road: '',
    subDistrict: '', district: '', province: '', postalCode: '', country: 'Thailand',
  });
  const [addrMsg, setAddrMsg] = useState('');
  const [addrErr, setAddrErr] = useState('');
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username,
        email: user.email,
        phonenumber: user.phonenumber,
      });
    }
  }, [user]);

  useEffect(() => {
    if (tab === 'addresses') {
      userApi.getAddresses().then((r) => setAddresses(r.data));
    }
  }, [tab]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      await userApi.updateMe(profileForm);
      await refetch();
      setProfileMsg('Profile updated successfully.');
    } catch (e: any) {
      setProfileErr(e.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const submitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setKycMsg('');
    setKycErr('');
    setSubmittingKyc(true);
    try {
      await userApi.submitKyc(kycForm);
      await refetch();
      setKycMsg('KYC submitted. Waiting for admin review.');
    } catch (e: any) {
      setKycErr(e.message);
    } finally {
      setSubmittingKyc(false);
    }
  };

  const saveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrMsg('');
    setAddrErr('');
    setSavingAddr(true);
    try {
      await userApi.addAddress(addrForm as any);
      const r = await userApi.getAddresses();
      setAddresses(r.data);
      setAddrMsg('Address added.');
      setAddrForm({ houseNumber: '', village: '', alley: '', road: '', subDistrict: '', district: '', province: '', postalCode: '', country: 'Thailand' });
    } catch (e: any) {
      setAddrErr(e.message);
    } finally {
      setSavingAddr(false);
    }
  };

  const deleteAddress = async (id: string) => {
    await userApi.deleteAddress(id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const kycStatusColor: Record<string, string> = {
    PENDING: 'text-yellow-400',
    APPROVED: 'text-green-400',
    REJECTED: 'text-red-400',
    UNSUBMITTED: 'text-gray-400',
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-indigo-900 flex items-center justify-center text-2xl font-bold text-indigo-300">
          {user?.username?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{user?.username}</h1>
          <div className="text-sm text-gray-500">{user?.role} &bull; KYC: <span className={kycStatusColor[user?.kycStatus ?? 'UNSUBMITTED']}>{user?.kycStatus}</span></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 rounded-lg p-1 w-fit border border-gray-800">
        {(['info', 'kyc', 'addresses'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${
              tab === t ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {t === 'info' ? 'Profile' : t === 'kyc' ? 'KYC' : 'Addresses'}
          </button>
        ))}
      </div>

      {/* Profile info */}
      {tab === 'info' && (
        <div className="card">
          <h2 className="font-semibold text-white mb-4">Edit Profile</h2>
          <form onSubmit={saveProfile} className="space-y-4">
            {[
              { key: 'username', label: 'Username', type: 'text' },
              { key: 'email', label: 'Email', type: 'email' },
              { key: 'phonenumber', label: 'Phone', type: 'tel' },
            ].map(({ key, label, type }) => (
              <div key={key}>
                <label className="label">{label}</label>
                <input
                  className="input"
                  type={type}
                  value={profileForm[key as keyof typeof profileForm]}
                  onChange={(e) => setProfileForm({ ...profileForm, [key]: e.target.value })}
                />
              </div>
            ))}
            {profileMsg && <p className="text-green-400 text-sm">{profileMsg}</p>}
            {profileErr && <p className="text-red-400 text-sm">{profileErr}</p>}
            <button className="btn-primary" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* KYC */}
      {tab === 'kyc' && (
        <div className="card">
          <h2 className="font-semibold text-white mb-1">KYC Verification</h2>
          <p className="text-gray-500 text-sm mb-4">
            Status: <span className={kycStatusColor[user?.kycStatus ?? 'UNSUBMITTED']}>{user?.kycStatus ?? 'UNSUBMITTED'}</span>
          </p>
          {user?.kycStatus === 'APPROVED' ? (
            <p className="text-green-400">Your identity has been verified. ✓</p>
          ) : (
            <form onSubmit={submitKyc} className="space-y-4">
              <div>
                <label className="label">ID Card Image URL</label>
                <input className="input" type="url" placeholder="https://..." value={kycForm.idCardUrl}
                  onChange={(e) => setKycForm({ ...kycForm, idCardUrl: e.target.value })} required />
              </div>
              <div>
                <label className="label">Selfie with ID URL</label>
                <input className="input" type="url" placeholder="https://..." value={kycForm.selfieUrl}
                  onChange={(e) => setKycForm({ ...kycForm, selfieUrl: e.target.value })} required />
              </div>
              {kycMsg && <p className="text-green-400 text-sm">{kycMsg}</p>}
              {kycErr && <p className="text-red-400 text-sm">{kycErr}</p>}
              <button className="btn-primary" disabled={submittingKyc}>
                {submittingKyc ? 'Submitting...' : 'Submit KYC'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Addresses */}
      {tab === 'addresses' && (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <div key={addr.id} className="card flex justify-between items-start">
              <div className="text-sm text-gray-300">
                <div className="font-medium text-white">{addr.houseNumber} {addr.village ?? ''}</div>
                <div>{addr.subDistrict}, {addr.district}, {addr.province} {addr.postalCode}</div>
                <div className="text-gray-500">{addr.country}</div>
              </div>
              <button onClick={() => deleteAddress(addr.id)} className="text-red-400 hover:text-red-300 text-sm">Delete</button>
            </div>
          ))}

          <div className="card">
            <h2 className="font-semibold text-white mb-4">Add Address</h2>
            <form onSubmit={saveAddress} className="grid grid-cols-2 gap-3">
              {[
                { key: 'houseNumber', label: 'House No.', required: true },
                { key: 'village', label: 'Village' },
                { key: 'alley', label: 'Alley' },
                { key: 'road', label: 'Road' },
                { key: 'subDistrict', label: 'Sub-district', required: true },
                { key: 'district', label: 'District', required: true },
                { key: 'province', label: 'Province', required: true },
                { key: 'postalCode', label: 'Postal Code', required: true },
              ].map(({ key, label, required }) => (
                <div key={key}>
                  <label className="label">{label}{required && ' *'}</label>
                  <input
                    className="input"
                    value={addrForm[key as keyof typeof addrForm]}
                    onChange={(e) => setAddrForm({ ...addrForm, [key]: e.target.value })}
                    required={required}
                  />
                </div>
              ))}
              <div className="col-span-2">
                {addrMsg && <p className="text-green-400 text-sm mb-2">{addrMsg}</p>}
                {addrErr && <p className="text-red-400 text-sm mb-2">{addrErr}</p>}
                <button className="btn-primary" disabled={savingAddr}>
                  {savingAddr ? 'Saving...' : 'Add Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
