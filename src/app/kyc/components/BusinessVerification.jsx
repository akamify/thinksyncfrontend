// components/kyc/BusinessVerification.jsx
'use client';
import { useState } from 'react';
import { verifyGst, verifyCin, verifyCompanyPan, verifyBank } from '../../../lib/api';


export default function BusinessVerification({ config, kycData, onNext, onStatusUpdate }) {
  const [gstin, setGstin] = useState('');
  const [cin, setCin] = useState('');
  const [companyPan, setCompanyPan] = useState('');
  const [companyPanName, setCompanyPanName] = useState('');
  const [account, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [loading, setLoading] = useState({ gst: false, cin: false, companyPan: false, bank: false });
  const [error, setError] = useState({ gst: '', cin: '', companyPan: '', bank: '' });

  const handleVerifyGst = async () => {
    setLoading(prev => ({ ...prev, gst: true }));
    setError(prev => ({ ...prev, gst: "" }));

    try {
      const res = await verifyGst(gstin);

      if (res.verified) {
        onStatusUpdate();
      } else {
        setError(prev => ({
          ...prev,
          gst: res.message || "Verification failed",
        }));
      }

    } catch (err) {
      setError(prev => ({
        ...prev,
        gst: err?.response?.data?.message || err.message,
      }));
    }

    setLoading(prev => ({ ...prev, gst: false }));
  };

  const handleVerifyCin = async () => {
    setLoading(prev => ({ ...prev, cin: true }));
    setError(prev => ({ ...prev, cin: '' }));
    try {
      const { verified, message } = await verifyCin(cin);
      if (verified) onStatusUpdate();
      else setError(prev => ({ ...prev, cin: message || 'Verification failed' }));
    } catch (err) {
      setError(prev => ({
        ...prev,
        cin:
          err?.response?.data?.message ||
          err?.message ||
          "Verification failed",
      }));
    }
    setLoading(prev => ({ ...prev, cin: false }));
  };

  const handleVerifyCompanyPan = async () => {
    setLoading(prev => ({ ...prev, companyPan: true }));
    setError(prev => ({ ...prev, companyPan: '' }));

    try {
      const res = await verifyCompanyPan(companyPan, companyPanName);

      if (res.verified) {
        onStatusUpdate();
      } else {
        setError(prev => ({
          ...prev,
          companyPan: res.message || "Verification failed",
        }));
      }

    } catch (err) {

      // ✅ MAIN FIX
      setError(prev => ({
        ...prev,
        companyPan:
          err?.response?.data?.message ||
          err?.message ||
          "Verification failed",
      }));

    }

    setLoading(prev => ({ ...prev, companyPan: false }));
  };

  const handleVerifyBank = async () => {
    setLoading(prev => ({ ...prev, bank: true }));
    setError(prev => ({ ...prev, bank: '' }));
    try {
      const { verified, message } = await verifyBank(account, ifsc);
      if (verified) onStatusUpdate();
      else setError(prev => ({ ...prev, bank: message || 'Verification failed' }));
    } catch (err) {
     setError(prev => ({
        ...prev,
        bank:
          err?.response?.data?.message ||
          err?.message ||
          "Bank Verification failed",
      }));
  }
  setLoading(prev => ({ ...prev, bank: false }));
};

const isGstVerified = !config.requireGstin || kycData.gst?.status === 'verified';
const isCinVerified = !config.requireCin || kycData.cin?.status === 'verified';

const isCompanyPanVerified =
  !config.requireCompanyPan || kycData.companyPan?.status === 'verified';

const isBankVerified = !config.requireBankCheack || kycData.bank?.status === 'verified';

const isComplete = isGstVerified && isCinVerified && isCompanyPanVerified && isBankVerified;

return (
  <div className="space-y-6">
    <h2 className="text-xl font-bold">Business & Bank Verification</h2>

    {config.requireGstin && (
      <div>
        <h3>GST</h3>
        {kycData.gst?.status === 'verified' ? <p className="text-green-500">Already Verified</p> : (
          <>
            <input type="text" value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())} placeholder="GSTIN" className="border p-2 w-full" />
            <button onClick={handleVerifyGst} disabled={loading.gst} className="bg-blue-500 text-white p-2 w-full mt-2">
              {loading.gst ? 'Verifying...' : 'Verify GST'}
            </button>
            {error.gst && <p className="text-red-500">{error.gst}</p>}
          </>
        )}
      </div>
    )}

    {config.requireCin && (
      <div>
        <h3>CIN</h3>
        {kycData.cin?.status === 'verified' ? <p className="text-green-500">Already Verified</p> : (
          <>
            <input type="text" value={cin} onChange={e => setCin(e.target.value.toUpperCase())} placeholder="CIN" className="border p-2 w-full" />
            <button onClick={handleVerifyCin} disabled={loading.cin} className="bg-blue-500 text-white p-2 w-full mt-2">
              {loading.cin ? 'Verifying...' : 'Verify CIN'}
            </button>
            {error.cin && <p className="text-red-500">{error.cin}</p>}
          </>
        )}
      </div>
    )}

    {config.requirePan && (
      <div>
        <h3>Company PAN</h3>
        {kycData.companyPan?.status === 'verified' ? <p className="text-green-500">Already Verified</p> : (
          <>
            <input type="text" value={companyPan} onChange={e => setCompanyPan(e.target.value.toUpperCase())} placeholder="Company PAN" className="border p-2 w-full" />
            <input type="text" value={companyPanName} onChange={e => setCompanyPanName(e.target.value)} placeholder="Company Name on PAN" className="border p-2 w-full mt-2" />
            <button onClick={handleVerifyCompanyPan} disabled={loading.companyPan} className="bg-blue-500 text-white p-2 w-full mt-2">
              {loading.companyPan ? 'Verifying...' : 'Verify Company PAN'}
            </button>
            {error.companyPan && <p className="text-red-500">{error.companyPan}</p>}
          </>
        )}
      </div>
    )}

    {config.requireBankCheack && (
      <div>
        <h3>Bank</h3>
        {kycData.bank?.status === 'verified' ? <p className="text-green-500">Already Verified</p> : (
          <>
            <input type="text" value={account} onChange={e => setAccount(e.target.value)} placeholder="Account Number" className="border p-2 w-full" />
            <input type="text" value={ifsc} onChange={e => setIfsc(e.target.value.toUpperCase())} placeholder="IFSC" className="border p-2 w-full mt-2" />
            <button onClick={handleVerifyBank} disabled={loading.bank} className="bg-blue-500 text-white p-2 w-full mt-2">
              {loading.bank ? 'Verifying...' : 'Verify Bank'}
            </button>
            {error.bank && <p className="text-red-500">{error.bank}</p>}
          </>
        )}
      </div>
    )}

    <button onClick={onNext} disabled={!isComplete} className="bg-blue-500 text-white p-2 w-full disabled:opacity-50">
      Continue
    </button>
  </div>
);
}