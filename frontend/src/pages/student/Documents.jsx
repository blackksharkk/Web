import React, { useEffect, useState } from 'react';
import { useAuth } from '../../App';
import { documentAPI } from '../../api';
import { Upload, FileText, Image, Award, Trash2, X, File } from 'lucide-react';
import './Documents.css';

const DOC_TYPES = [
  { id: 'aadhar', label: 'Aadhar Card', icon: FileText },
  { id: 'certificate', label: 'Certificate', icon: Award },
  { id: 'photo', label: 'Photo', icon: Image },
  { id: 'other', label: 'Other Document', icon: File },
];

export default function StudentDocuments() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const data = await documentAPI.getAll(user.id);
      setDocuments(data.documents || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedType) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      setUploading(true);
      try {
        await documentAPI.upload(user.id, file.name, selectedType, base64);
        setShowUpload(false);
        setSelectedType('');
        loadDocuments();
      } catch (error) {
        console.error('Error uploading:', error);
        alert('Failed to upload document');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const deleteDocument = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    try {
      await documentAPI.delete(docId);
      loadDocuments();
    } catch (error) {
      alert('Failed to delete document');
    }
  };

  const getDocTypeLabel = (type) => {
    return DOC_TYPES.find((d) => d.id === type)?.label || 'Document';
  };

  const getDocIcon = (type) => {
    const DocIcon = DOC_TYPES.find((d) => d.id === type)?.icon || File;
    return <DocIcon size={24} />;
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="documents-page">
      {/* Upload Card */}
      <div className="upload-card" onClick={() => setShowUpload(true)}>
        <Upload size={32} />
        <h3>Upload Document</h3>
        <p>Upload Aadhar, Certificates, Photos & more</p>
      </div>

      {/* Documents List */}
      <section className="documents-section">
        <h2>My Documents</h2>
        {documents.length > 0 ? (
          <div className="documents-grid">
            {documents.map((doc) => (
              <div key={doc.id} className="document-card">
                <div className="doc-icon">
                  {getDocIcon(doc.doc_type)}
                </div>
                <div className="doc-info">
                  <span className="doc-name">{doc.filename}</span>
                  <span className="doc-type">{getDocTypeLabel(doc.doc_type)}</span>
                  <span className="doc-date">
                    {new Date(doc.uploaded_at).toLocaleDateString()}
                  </span>
                </div>
                <button className="delete-btn" onClick={() => deleteDocument(doc.id)}>
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <FileText size={48} />
            <p>No documents uploaded yet</p>
          </div>
        )}
      </section>

      {/* Upload Modal */}
      {showUpload && (
        <div className="modal-overlay" onClick={() => setShowUpload(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Document</h3>
              <button className="close-btn" onClick={() => setShowUpload(false)}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              <p className="select-label">Select Document Type</p>
              <div className="type-grid">
                {DOC_TYPES.map((type) => (
                  <button
                    key={type.id}
                    className={`type-btn ${selectedType === type.id ? 'selected' : ''}`}
                    onClick={() => setSelectedType(type.id)}
                  >
                    <type.icon size={24} />
                    <span>{type.label}</span>
                  </button>
                ))}
              </div>

              {selectedType && (
                <div className="file-input-wrapper">
                  <label className="file-input-label">
                    <Upload size={24} />
                    <span>{uploading ? 'Uploading...' : 'Choose File'}</span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileSelect}
                      disabled={uploading}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
