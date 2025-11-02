import React, { useEffect, useState, useRef } from 'react';
import { Api } from '../api';
import { API_BASE_URL } from '../config';
import { 
  FaFolder, 
  FaChevronRight,
  FaPython,
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaMarkdown,
  FaFilePdf,
  FaFileImage,
  FaFileCode,
  FaFile,
  FaFileAlt,
  FaDatabase,
  FaUpload,
  FaTimes
} from 'react-icons/fa';

function FileIcon({ fileName }) {
  const getFileExtension = (name) => {
    const parts = name.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  };

  const getIconByExtension = (ext) => {
    switch (ext) {
      case 'py':
        return <FaPython />;
      case 'html':
        return <FaHtml5 />;
      case 'css':
        return <FaCss3Alt />;
      case 'js':
      case 'jsx':
        return <FaJs />;
      case 'json':
        return <FaDatabase />;
      case 'md':
        return <FaMarkdown />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FaFileImage />;
      case 'pdf':
        return <FaFilePdf />;
      case 'ts':
      case 'tsx':
      case 'vue':
      case 'php':
      case 'rb':
      case 'java':
      case 'cpp':
      case 'c':
        return <FaFileCode />;
      case 'txt':
      case 'csv':
      case 'xml':
        return <FaFileAlt />;
      default:
        return <FaFile />;
    }
  };

  const extension = getFileExtension(fileName);
  return (
    <div className={`file-icon file-${extension || 'generic'}`}>
      {getIconByExtension(extension)}
      {extension && <span className="file-extension">{extension}</span>}
    </div>
  );
}

function FolderIcon() {
  return <FaFolder />;
}

function ChevronRight() {
  return <FaChevronRight />;
}
export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [currentPath, setCurrentPath] = useState('/');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [createFolderError, setCreateFolderError] = useState(null);
  const [selectedPaths, setSelectedPaths] = useState(new Set());
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  // Upload state
  const fileInputRef = useRef(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const fetchItems = async (path = '') => {
    setLoading(true);
    setError(null);
    try {
      const query = path ? `?path=${encodeURIComponent(path)}` : '';
      const response = await Api.get(`/local_drive/get-data/${query}`);
      setItems(response.items || []);
      setCurrentPath(response.current_path || '/');
    } catch (err) {
      console.error('Failed to fetch items:', err);
      setError('Failed to load files and folders. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    setCreateFolderError(null);
    try {
      // Api.post returns parsed JSON on success or throws an error with .data on failure
      const data = await Api.post('/local_drive/create-folder/', {
        folder_name: newFolderName,
        path: currentPath,
      });

      // success (201 or 200) -> refresh UI
      setIsCreateFolderModalOpen(false);
      setNewFolderName('');
      fetchItems(currentPath); // Refresh the current folder
      return data;
    } catch (err) {
      // err may be an Error with .data (parsed response) or just a message
      console.error('Failed to create folder:', err);
      const msg = err?.data?.message || err?.message || 'Failed to create folder. Please try again later.';
      setCreateFolderError(msg);
    }
  };

  const toggleSelect = (path) => {
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
    setIsUploadModalOpen(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const files = Array.from(event.dataTransfer.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
    setIsUploadModalOpen(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    setUploadError(null);
    setUploading(true);
    let successCount = 0;

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        if (currentPath !== '/') {
          formData.append('path', currentPath);
        }

        try {
          const xhr = new XMLHttpRequest();
          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              setUploadProgress(prev => ({
                ...prev,
                [i]: Math.round((event.loaded * 100) / event.total)
              }));
            }
          });

          // Wrap XHR in a promise
          await new Promise((resolve, reject) => {
            xhr.onload = () => {
              if (xhr.status >= 200 && xhr.status < 300) {
                successCount++;
                resolve(xhr.response);
              } else {
                reject(new Error(`Upload failed with status ${xhr.status}`));
              }
            };
            xhr.onerror = () => reject(new Error('Network error during upload'));
            xhr.open('POST', `${API_BASE_URL}/local_drive/upload/`);
            const token = localStorage.getItem('authToken');
            if (token) xhr.setRequestHeader('Authorization', `Token ${token}`);
            xhr.send(formData);
          });
        } catch (err) {
          console.error(`Failed to upload ${file.name}:`, err);
          setUploadError(prev => 
            prev ? `${prev}\n${file.name}: ${err.message}` : `${file.name}: ${err.message}`
          );
        }
      }

      if (successCount === selectedFiles.length) {
        setIsUploadModalOpen(false);
        setSelectedFiles([]);
        setUploadProgress({});
        fetchItems(currentPath); // Refresh the current folder
      }
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadError(err.message || 'Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  // Download handler: POST to /local_drive/download/ with { paths: [...] }
  const handleDownload = async () => {
    setDownloadError(null);
    setDownloading(true);
    try {
      const paths = Array.from(selectedPaths);
      const token = localStorage.getItem('authToken');

      const res = await fetch(`${API_BASE_URL}/local_drive/download/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        body: JSON.stringify({ paths }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok) {
        // Try to parse JSON error
        if (contentType.includes('application/json')) {
          const data = await res.json();
          throw new Error(data.message || JSON.stringify(data));
        }
        throw new Error(res.statusText || `Download failed (${res.status})`);
      }

      // If response is JSON, treat as error message
      if (contentType.includes('application/json')) {
        const data = await res.json();
        throw new Error(data.message || JSON.stringify(data));
      }

      const blob = await res.blob();
      // Try to get filename from content-disposition
      const disposition = res.headers.get('content-disposition') || '';
      let filename = 'download';
      const match = disposition.match(/filename\*=UTF-8''(.+)|filename="?([^\"]+)"?/);
      if (match) {
        filename = decodeURIComponent(match[1] || match[2]);
      } else {
        // fallback: if single selection, use basename
        if (paths.length === 1) {
          const p = paths[0];
          const parts = p.split('/').filter(Boolean);
          filename = parts[parts.length - 1] || 'download';
        } else {
          // multiple -> zip
          filename = 'download.zip';
        }
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      // cleanup & refresh
      setIsDownloadModalOpen(false);
      setSelectedPaths(new Set());
      fetchItems(currentPath);
    } catch (err) {
      console.error('Download failed', err);
      setDownloadError(err.message || 'Failed to download selected items');
    } finally {
      setDownloading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleteError(null);
    setDeleting(true);
    try {
      const paths = Array.from(selectedPaths);
      await Api.post('/local_drive/delete/', { paths });
      setIsDeleteModalOpen(false);
      setSelectedPaths(new Set());
      fetchItems(currentPath);
    } catch (err) {
      console.error('Delete failed', err);
      const msg = err?.data?.message || err?.message || 'Failed to delete selected items';
      setDeleteError(msg);
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <p>Loading your files...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-top">
          <h1>My Files</h1>
          <div className="header-actions">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              style={{ display: 'none' }}
              multiple
            />
            <button 
              className="upload-btn"
              onClick={() => fileInputRef.current.click()}
            >
              <FaUpload /> Upload Files
            </button>
            <button 
              className="create-folder-btn"
              onClick={() => setIsCreateFolderModalOpen(true)}
            >
              Create Folder
            </button>
            <button
              className="download-btn"
              onClick={() => setIsDownloadModalOpen(true)}
              disabled={selectedPaths.size === 0}
            >
              Download {selectedPaths.size > 0 && `(${selectedPaths.size})`}
            </button>
            <button
              className="delete-btn"
              onClick={() => setIsDeleteModalOpen(true)}
              disabled={selectedPaths.size === 0}
            >
              Delete {selectedPaths.size > 0 && `(${selectedPaths.size})`}
            </button>
          </div>
        </div>
        <div className="breadcrumbs">
          <button 
            className="breadcrumb-item" 
            onClick={() => fetchItems()}
          >
            Home
          </button>
          {currentPath !== '/' && (
            <>
              <ChevronRight />
              {currentPath.split('/').filter(Boolean).map((path, index, paths) => {
                const fullPath = '/' + paths.slice(0, index + 1).join('/');
                return (
                  <React.Fragment key={fullPath}>
                    <button
                      className="breadcrumb-item"
                      onClick={() => fetchItems(fullPath)}
                    >
                      {path}
                    </button>
                    {index < paths.length - 1 && <ChevronRight />}
                  </React.Fragment>
                );
              })}
            </>
          )}
        </div>
      </div>

      {isCreateFolderModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Create New Folder</h2>
            <div className="modal-path">
              Creating folder at: <span className="path-text">{currentPath}</span>
            </div>
            <form onSubmit={handleCreateFolder}>
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Enter folder name"
                autoFocus
              />
              {createFolderError && (
                <div className="error-message">{createFolderError}</div>
              )}
              <div className="modal-actions">
                <button type="button" onClick={() => {
                  setIsCreateFolderModalOpen(false);
                  setNewFolderName('');
                  setCreateFolderError(null);
                }}>
                  Cancel
                </button>
                <button type="submit" disabled={!newFolderName.trim()}>
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Confirm Delete</h2>
            <div className="modal-path">
              This will delete the following paths:
            </div>
            <div className="delete-list" style={{ maxHeight: '160px', overflow: 'auto', marginBottom: '1rem' }}>
              {Array.from(selectedPaths).map((p) => (
                <div key={p} className="delete-path">{p}</div>
              ))}
            </div>
            {deleteError && <div className="error-message">{deleteError}</div>}
            <div className="modal-actions">
              <button type="button" onClick={() => setIsDeleteModalOpen(false)} disabled={deleting}>
                Cancel
              </button>
              <button type="button" onClick={handleDeleteConfirm} disabled={deleting || selectedPaths.size === 0}>
                {deleting ? 'Deleting...' : `Delete (${selectedPaths.size})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {isDownloadModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Download Selected</h2>
            <div className="modal-path">
              The following paths will be downloaded:
            </div>
            <div className="delete-list" style={{ maxHeight: '160px', overflow: 'auto', marginBottom: '1rem' }}>
              {Array.from(selectedPaths).map((p) => (
                <div key={p} className="delete-path">{p}</div>
              ))}
            </div>
            {downloadError && <div className="error-message">{downloadError}</div>}
            <div className="modal-actions">
              <button type="button" onClick={() => setIsDownloadModalOpen(false)} disabled={downloading}>
                Cancel
              </button>
              <button type="button" onClick={handleDownload} disabled={downloading || selectedPaths.size === 0}>
                {downloading ? 'Preparing...' : `Download (${selectedPaths.size})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {isUploadModalOpen && (
        <div className="modal-overlay">
          <div className="modal upload-modal">
            <h2>Upload Files</h2>
            <div className="modal-path">
              Uploading to: <span className="path-text">{currentPath}</span>
            </div>
            <div className="upload-list">
              {selectedFiles.map((file, index) => (
                <div key={index} className="upload-item">
                  <div className="upload-item-name">
                    <FileIcon fileName={file.name} />
                    <span>{file.name}</span>
                  </div>
                  <div className="upload-item-progress">
                    {uploading && (
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${uploadProgress[index] || 0}%` }}
                        />
                      </div>
                    )}
                    {!uploading && (
                      <button
                        className="remove-file-btn"
                        onClick={() => removeFile(index)}
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {uploadError && <div className="error-message">{uploadError}</div>}
            <div className="drop-zone" onDrop={handleDrop} onDragOver={handleDragOver}>
              Drag files here or <button onClick={() => fileInputRef.current.click()}>browse</button>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                onClick={() => {
                  setIsUploadModalOpen(false);
                  setSelectedFiles([]);
                  setUploadProgress({});
                  setUploadError(null);
                }}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0}
              >
                {uploading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-4" onDrop={handleDrop} onDragOver={handleDragOver}>
        {items.length === 0 ? (
          <div className="no-items">
            <p>No files or folders found</p>
          </div>
        ) : (
          <div className="items-grid">
            {items.map((item) => (
              <div 
                key={item.path} 
                className={`item-card ${selectedPaths.has(item.path) ? 'selected' : ''}`}
                onClick={() => item.type === 'folder' && fetchItems(item.path)}
                role="button"
                tabIndex={0}
              >
                <input
                  type="checkbox"
                  className="item-checkbox"
                  checked={selectedPaths.has(item.path)}
                  onChange={(e) => { e.stopPropagation(); toggleSelect(item.path); }}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="item-icon">
                  {item.type === 'file' ? <FileIcon fileName={item.name} /> : <FolderIcon />}
                </div>
                <div className="item-name">{item.name}</div>
                <div className="item-type">
                  {item.type === 'file' && item.name.includes('.') 
                    ? item.name.split('.').pop().toUpperCase()
                    : item.type}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}