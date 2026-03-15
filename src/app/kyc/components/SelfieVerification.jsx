// components/SelfieVerification.jsx
'use client';
import { useState } from 'react';
import { getPresignUrl, uploadToS3, saveKycImage } from '../../../lib/api';

export default function SelfieVerification({ config, kycData, onNext, onStatusUpdate }) {
  const [selfieFile, setSelfieFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUploadSelfie = async () => {
    setLoading(true);
    setError('');
    try {
      const { uploadUrl, key } = await getPresignUrl(selfieFile.name, selfieFile.type, 'selfie');
      await uploadToS3(uploadUrl, selfieFile);
      const { message } = await saveKycImage(key, 'selfie');
      onStatusUpdate();
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const isSelfieVerified = kycData.faceMatch?.matched;

  const isComplete = isSelfieVerified;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Selfie Verification</h2>
      
      <div>
        {isSelfieVerified ? <p className="text-green-500">Already Verified</p> : (
          <>
            <input type="file" onChange={e => setSelfieFile(e.target.files[0])} className="border p-2 w-full" />
            <button onClick={handleUploadSelfie} disabled={loading || !selfieFile} className="bg-blue-500 text-white p-2 w-full mt-2">
              {loading ? 'Uploading...' : 'Upload Selfie'}
            </button>
            {error && <p className="text-red-500">{error}</p>}
          </>
        )}
      </div>
      
      <button onClick={onNext} disabled={!isComplete} className="bg-blue-500 text-white p-2 w-full disabled:opacity-50">
        Continue
      </button>
    </div>
  );
}