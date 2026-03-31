import React, { useState } from 'react';
import { UploadCloud, CheckCircle } from 'lucide-react';
import api from '../services/api';

const SubmitProject = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    if (file) {
      formData.append('file', file);
    }
    
    try {
      await api.post('/projects', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setSubmitted(true);
      setTitle('');
      setDescription('');
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit project.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmitted(false);
    setTitle('');
    setDescription('');
    setFile(null);
    setError('');
  };

  if (submitted) {
    return (
      <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', paddingTop: '4rem' }}>
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px' }}>
           <CheckCircle color="var(--success)" size={64} style={{ marginBottom: '1.5rem', margin: '0 auto' }} />
           <h2>Project Submitted Successfully!</h2>
           <p className="text-muted" style={{ margin: '1rem 0 2rem' }}>
             Your project has been sent to the review team. You will receive an email once its status is updated.
           </p>
           <button onClick={resetForm} className="btn btn-primary">
             Submit Another Project
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1>Submit New Project</h1>
        <p className="text-muted">Fill out the details below to submit your project for approval.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '800px' }}>
        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label className="form-label">Project Title</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Next-Gen Marketing Campaign" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Detailed Description</label>
            <textarea 
              className="form-input" 
              rows={6}
              placeholder="Describe the goals, scope, and expected outcomes of the project..." 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required 
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Supporting Documents Upload</label>
            <div 
              style={{
                border: '2px dashed var(--border-color)',
                borderRadius: '8px',
                padding: '3rem 2rem',
                textAlign: 'center',
                background: 'rgba(15, 23, 42, 0.4)',
                cursor: 'pointer',
                transition: 'all 0.3s',
                position: 'relative'
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-primary)'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
            >
              <input 
                type="file" 
                onChange={handleFileChange}
                accept=".pdf,.docx,.zip"
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
              />
              <UploadCloud size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
              <p style={{ fontWeight: '500', marginBottom: '0.5rem' }}>{file ? file.name : 'Click or drag files here'}</p>
              <p className="text-muted" style={{ fontSize: '0.85rem' }}>Support PDF, DOCX, ZIP (Max. 10MB)</p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn" style={{ background: 'rgba(255,255,255,0.05)' }}>
              Save Draft
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitProject;
