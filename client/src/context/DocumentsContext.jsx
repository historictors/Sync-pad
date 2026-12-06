import { createContext, useContext, useState } from 'react';
import { MOCK_DOCUMENTS, MOCK_USER, MOCK_USERS } from '../data/sampleData';

// TODO: Replace mock documents state with backend REST + Socket.IO in integration step.
const DocumentsContext = createContext(null);

export function DocumentsProvider({ children }) {
  const [documents, setDocuments] = useState(MOCK_DOCUMENTS);

  const getDocumentById = (id) => documents.find((doc) => doc._id === id) || null;

  const createDocument = (titleInput, ownerUser) => {
    const cleanTitle = (titleInput || '').trim() || 'Untitled Document';
    const owner = ownerUser || MOCK_USER;
    const newDoc = {
      _id: `doc-${Date.now()}`,
      title: cleanTitle,
      owner: {
        _id: owner._id,
        name: owner.name,
        email: owner.email,
        color: owner.color || 'bg-primary',
      },
      role: 'owner',
      updatedAtLabel: 'Edited just now',
      collaborators: [],
      content: { ops: [] },
    };
    setDocuments((prev) => [newDoc, ...prev]);
    return newDoc;
  };

  const updateDocumentTitle = (id, title) => {
    const cleanTitle = title.trim() || 'Untitled Document';
    setDocuments((prev) =>
      prev.map((doc) =>
        doc._id === id
          ? { ...doc, title: cleanTitle, updatedAtLabel: 'Edited just now' }
          : doc
      )
    );
  };

  const updateDocumentContent = (id, content) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc._id === id
          ? { ...doc, content, updatedAtLabel: 'Edited just now' }
          : doc
      )
    );
  };

  const deleteDocument = (id) => {
    setDocuments((prev) => prev.filter((doc) => doc._id !== id));
  };

  const addCollaborator = (docId, emailInput, role) => {
    const email = (emailInput || '').trim().toLowerCase();
    if (!email) {
      return { ok: false, message: 'Please enter an email address' };
    }

    const doc = getDocumentById(docId);
    if (!doc) {
      return { ok: false, message: 'Document not found' };
    }

    const foundUser = MOCK_USERS.find((u) => u.email.toLowerCase() === email);
    if (!foundUser) {
      return { ok: false, message: 'No user found with this email' };
    }

    if (foundUser._id === doc.owner._id) {
      return { ok: false, message: 'You cannot share with the document owner' };
    }

    const alreadyShared = doc.collaborators.some((c) => c.user._id === foundUser._id);
    if (alreadyShared) {
      return { ok: false, message: 'Already shared with this user' };
    }

    setDocuments((prev) =>
      prev.map((item) =>
        item._id === docId
          ? {
              ...item,
              collaborators: [...item.collaborators, { user: foundUser, role }],
            }
          : item
      )
    );

    return { ok: true, user: foundUser };
  };

  const updateCollaboratorRole = (docId, userId, newRole) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item._id === docId
          ? {
              ...item,
              collaborators: item.collaborators.map((c) =>
                c.user._id === userId ? { ...c, role: newRole } : c
              ),
            }
          : item
      )
    );
  };

  const removeCollaborator = (docId, userId) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item._id === docId
          ? {
              ...item,
              collaborators: item.collaborators.filter((c) => c.user._id !== userId),
            }
          : item
      )
    );
  };

  return (
    <DocumentsContext.Provider
      value={{
        documents,
        getDocumentById,
        createDocument,
        updateDocumentTitle,
        updateDocumentContent,
        deleteDocument,
        addCollaborator,
        updateCollaboratorRole,
        removeCollaborator,
      }}
    >
      {children}
    </DocumentsContext.Provider>
  );
}

export function useDocuments() {
  const ctx = useContext(DocumentsContext);
  if (!ctx) {
    throw new Error('useDocuments must be used inside DocumentsProvider');
  }
  return ctx;
}
