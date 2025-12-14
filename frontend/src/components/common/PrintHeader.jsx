import React, { useEffect, useState } from 'react';
import client from '../../api/client';

const PrintHeader = ({ title }) => {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    // ডাটাবেস থেকে কোম্পানির তথ্য আনছি
    client.get('/settings/company')
      .then(res => setCompany(res.data))
      .catch(err => console.error(err));
  }, []);

  if (!company) return null;

  return (
    <div className="text-center border-b-2 border-gray-800 pb-4 mb-6 print-header">
      <h1 className="text-3xl font-bold text-gray-900 uppercase tracking-wide">
        {company.company_name}
      </h1>
      <p className="text-sm text-gray-600 mt-1">
        {company.address} | 📞 {company.phone} | ✉️ {company.email}
      </p>
      {/* রিপোর্টের নাম */}
      {title && (
        <div className="mt-4">
          <span className="bg-gray-200 text-gray-800 px-4 py-1 rounded-full text-sm font-bold uppercase">
            {title}
          </span>
        </div>
      )}
    </div>
  );
};

export default PrintHeader;