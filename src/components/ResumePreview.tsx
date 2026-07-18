export interface ResumeData {
  name?: string;
  title?: string;
  contact?: {
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
    github?: string;
  };
  summary?: string;
  skills?: string[];
  experience?: {
    company?: string;
    role?: string;
    duration?: string;
    description?: string[];
  }[];
  education?: {
    school?: string;
    degree?: string;
    duration?: string;
  }[];
}

interface ResumePreviewProps {
  data: ResumeData;
  isStreaming: boolean;
}

export default function ResumePreview({ data, isStreaming }: ResumePreviewProps) {
  return (
    <div className="resume-paper">
      {/* Decorative indicator when streaming */}
      {isStreaming && (
        <div className="streaming-indicator-bar">
          <span className="dot-pulse-slow"></span>
          Streaming AI Preview...
        </div>
      )}

      {/* Header Section */}
      <div className="resume-header">
        <h1 className="resume-name">
          {data.name || <span className="placeholder-text">Full Name</span>}
        </h1>
        <h2 className="resume-title">
          {data.title || <span className="placeholder-text">Professional Title</span>}
        </h2>

        {data.contact && (
          <div className="resume-contact">
            {data.contact.email && <span>📧 {data.contact.email}</span>}
            {data.contact.phone && <span>📞 {data.contact.phone}</span>}
            {data.contact.location && <span>📍 {data.contact.location}</span>}
            {data.contact.linkedin && <span>🔗 {data.contact.linkedin}</span>}
            {data.contact.github && <span>💻 {data.contact.github}</span>}
          </div>
        )}
      </div>

      {/* Summary Section */}
      {(data.summary || isStreaming) && (
        <div className="resume-section">
          <h3 className="section-title">Professional Summary</h3>
          <p className="resume-summary">
            {data.summary || <span className="placeholder-text">AI is typing executive summary...</span>}
          </p>
        </div>
      )}

      {/* Skills Section */}
      {((data.skills && data.skills.length > 0) || isStreaming) && (
        <div className="resume-section">
          <h3 className="section-title">Technical Expertise</h3>
          <div className="skills-grid">
            {data.skills && data.skills.length > 0 ? (
              data.skills.map((skill, index) => (
                <span key={index} className="skill-badge">
                  {skill}
                </span>
              ))
            ) : (
              <span className="placeholder-text">Generating key skill tags...</span>
            )}
          </div>
        </div>
      )}

      {/* Work Experience Section */}
      {((data.experience && data.experience.length > 0) || isStreaming) && (
        <div className="resume-section">
          <h3 className="section-title">Professional Experience</h3>
          <div className="experience-list">
            {data.experience && data.experience.length > 0 ? (
              data.experience.map((exp, index) => (
                <div key={index} className="exp-item">
                  <div className="exp-header">
                    <span className="exp-role">{exp.role || "Role Title"}</span>
                    <span className="exp-duration">{exp.duration || "Dates"}</span>
                  </div>
                  <div className="exp-company">{exp.company || "Company Name"}</div>
                  {exp.description && exp.description.length > 0 && (
                    <ul className="exp-bullet-list">
                      {exp.description.map((bullet, idx) => (
                        <li key={idx}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))
            ) : (
              <span className="placeholder-text">Generating employment logs...</span>
            )}
          </div>
        </div>
      )}

      {/* Education Section */}
      {((data.education && data.education.length > 0) || isStreaming) && (
        <div className="resume-section">
          <h3 className="section-title">Education & Credentials</h3>
          <div className="education-list">
            {data.education && data.education.length > 0 ? (
              data.education.map((edu, index) => (
                <div key={index} className="edu-item">
                  <div className="edu-header">
                    <span className="edu-degree">{edu.degree || "Degree Title"}</span>
                    <span className="edu-duration">{edu.duration || "Dates"}</span>
                  </div>
                  <div className="edu-school">{edu.school || "School / University"}</div>
                </div>
              ))
            ) : (
              <span className="placeholder-text">Generating credentials...</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
