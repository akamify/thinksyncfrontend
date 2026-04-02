'use client';
import { useState } from 'react';
import { 
  Building2, 
  Briefcase, 
  FileText, 
  Landmark, 
  CheckCircle2, 
  Loader2, 
  AlertCircle, 
  ChevronRight 
} from 'lucide-react';
import { verifyGst, verifyCin, verifyCompanyPan, verifyBank } from '../../../lib/api';

// ✅ FIXED: Move this component OUTSIDE the main function so it doesn't re-create on every render
const VerificationSection = ({ title, icon: Icon, isVerified, isLoading, errorMsg, children, onVerify, verifyLabel }) => (
  <div className={`p-5 rounded-2xl border transition-all ${isVerified ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
    <div className="flex justify-between items-center mb-4">
      <div className="flex items-center space-x-3">
        <div className="bg-white p-2 rounded-lg shadow-sm">
          <Icon className="w-5 h-5 text-indigo-600" />
        </div>
        <h3 className="font-semibold text-slate-800">{title}</h3>
      </div>
      {isVerified && (
        <span className="flex items-center text-emerald-600 text-sm font-bold">
          <CheckCircle2 className="w-4 h-4 mr-1"/> Verified
        </span>
      )}
    </div>

    {!isVerified && (
      <div className="space-y-3">
        {children}
        <button
          onClick={onVerify}
          disabled={isLoading}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center text-sm"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : verifyLabel}
        </button>
        {errorMsg && (
          <div className="flex items-center text-red-500 text-xs mt-1">
            <AlertCircle className="w-3.5 h-3.5 mr-1"/> {errorMsg}
          </div>
        )}
      </div>
    )}
  </div>
);

export default function BusinessVerification({ config, kycData, onNext, onStatusUpdate }) {
  const [gstin, setGstin] = useState('');
  const [cin, setCin] = useState('');
  const [companyPan, setCompanyPan] = useState('');
  const [companyPanName, setCompanyPanName] = useState('');
  const [account, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  
  const [loading, setLoading] = useState({ gst: false, cin: false, companyPan: false, bank: false });
  const [error, setError] = useState({ gst: '', cin: '', companyPan: '', bank: '' });

  // Verification Logic Handlers
  const handleVerify = async (type, fn, payload) => {
    setLoading(prev => ({ ...prev, [type]: true }));
    setError(prev => ({ ...prev, [type]: "" }));
    try {
      const res = await fn(...payload);
      if (res.verified) {
        onStatusUpdate();
      } else {
        setError(prev => ({ ...prev, [type]: res.message || "Verification failed" }));
      }
    } catch (err) {
      setError(prev => ({ ...prev, [type]: err?.response?.data?.message || err.message }));
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  };

  const isGstVerified = !config.requireGstin || kycData.gst?.status === 'verified';
  const isCinVerified = !config.requireCin || kycData.cin?.status === 'verified';
  const isCompanyPanVerified = !config.requirePan || kycData.companyPan?.status === 'verified';
  const isBankVerified = !config.requireBankCheack || kycData.bank?.status === 'verified';

  const isComplete = isGstVerified && isCinVerified && isCompanyPanVerified && isBankVerified;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Business Verification</h2>
        <p className="text-sm text-slate-500">Provide registration and banking details for your entity.</p>
      </div>

      <div className="space-y-4">
        {/* GST Section */}
        {config.requireGstin && (
          <VerificationSection
            title="GST Identification"
            icon={Building2}
            isVerified={isGstVerified}
            isLoading={loading.gst}
            errorMsg={error.gst}
            verifyLabel="Verify GSTIN"
            onVerify={() => handleVerify('gst', verifyGst, [gstin])}
          >
            <input
              type="text"
              value={gstin}
              onChange={e => setGstin(e.target.value.toUpperCase())}
              placeholder="Enter GSTIN"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
            />
          </VerificationSection>
        )}

        {/* CIN Section */}
        {config.requireCin && (
          <VerificationSection
            title="Corporate ID (CIN)"
            icon={Briefcase}
            isVerified={isCinVerified}
            isLoading={loading.cin}
            errorMsg={error.cin}
            verifyLabel="Verify CIN"
            onVerify={() => handleVerify('cin', verifyCin, [cin])}
          >
            <input
              type="text"
              value={cin}
              onChange={e => setCin(e.target.value.toUpperCase())}
              placeholder="Enter CIN"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
            />
          </VerificationSection>
        )}

        {/* Company PAN Section */}
        {config.requirePan && (
          <VerificationSection
            title="Company PAN"
            icon={FileText}
            isVerified={isCompanyPanVerified}
            isLoading={loading.companyPan}
            errorMsg={error.companyPan}
            verifyLabel="Verify Business PAN"
            onVerify={() => handleVerify('companyPan', verifyCompanyPan, [companyPan, companyPanName])}
          >
            <div className="space-y-2">
              <input
                type="text"
                value={companyPan}
                onChange={e => setCompanyPan(e.target.value.toUpperCase())}
                placeholder="Company PAN"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
              <input
                type="text"
                value={companyPanName}
                onChange={e => setCompanyPanName(e.target.value)}
                placeholder="Registered Company Name"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>
          </VerificationSection>
        )}

        {/* Bank Section */}
        {config.requireBankCheack && (
          <VerificationSection
            title="Bank Settlement Account"
            icon={Landmark}
            isVerified={isBankVerified}
            isLoading={loading.bank}
            errorMsg={error.bank}
            verifyLabel="Verify Bank Account"
            onVerify={() => handleVerify('bank', verifyBank, [account, ifsc])}
          >
            <div className="space-y-2">
              <input
                type="text"
                value={account}
                onChange={e => setAccount(e.target.value)}
                placeholder="Account Number"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
              <input
                type="text"
                value={ifsc}
                onChange={e => setIfsc(e.target.value.toUpperCase())}
                placeholder="IFSC Code"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>
          </VerificationSection>
        )}
      </div>

      <button
        onClick={onNext}
        disabled={!isComplete}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center group mt-4"
      >
        Continue
        <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}