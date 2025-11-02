import React, { useEffect, useState } from 'react';
import { Api } from '../api';

export default function SamplePage() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Example: call a sample endpoint when available. Replace '/status' with real endpoint.
    Api.get('/status')
      .then((data) => setStatus(data))
      .catch((err) => setError(err));
  }, []);

  return (
    <div className="page sample-page">
      <h1>Sample API Page</h1>
      {error && (
        <div className="error">Error: {error.message || 'Request failed'}</div>
      )}
      <pre className="response">{status ? JSON.stringify(status, null, 2) : 'Loading...'}</pre>
    </div>
  );
}
