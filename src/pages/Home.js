import React from 'react';
import { Api } from '../api';

export default function Home() {
  const user = Api.getUser();
  const displayName = user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username : null;
  return (
    <div className="page home-page">
      <h1>Welcome{displayName ? `, ${displayName}` : ''}</h1>
      <p>This is the responsive home / dashboard. View it on mobile and desktop.</p>
    </div>
  );
}
