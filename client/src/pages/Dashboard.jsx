import { useMemo, useState } from 'react';
import { FilePlus2, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import DocCard from '../components/DocCard';
import EmptyState from '../components/EmptyState';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useDocuments } from '../context/DocumentsContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { documents, createDocument, deleteDocument } = useDocuments();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('mine'); // 'mine' | 'shared'
  const [search, setSearch] = useState('');

  // New Document Modal state
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  // Confirm Delete Dialog state
  const [docToDelete, setDocToDelete] = useState(null);

  const filteredDocs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return documents.filter((doc) => {
      const matchesTab = activeTab === 'mine' ? doc.role === 'owner' : doc.role !== 'owner';
      const matchesSearch = !query || doc.title.toLowerCase().includes(query);
      return matchesTab && matchesSearch;
    });
  }, [documents, activeTab, search]);

  const handleCreateDocument = (e) => {
    e.preventDefault();
    const created = createDocument(newTitle || 'Untitled Document', user);
    setNewTitle('');
    setIsNewModalOpen(false);
    toast.success(`Created "${created.title}"`);
    navigate(`/doc/${created._id}`);
  };

  const handleConfirmDelete = () => {
    if (!docToDelete) return;
    const deletedTitle = docToDelete.title;
    deleteDocument(docToDelete._id);
    setDocToDelete(null);
    toast.success(`Deleted "${deletedTitle}"`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar />

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col gap-8">
        {/* Top Heading & Primary Action */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg uppercase">
              YOUR DOCUMENTS
            </h1>
            <p className="font-body text-body-md text-light-on-surface-alt mt-1">
              Pick up where your team left off.
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={() => setIsNewModalOpen(true)}
            className="shrink-0"
          >
            <Plus size={22} aria-hidden="true" />
            <span>+ NEW DOCUMENT</span>
          </Button>
        </section>

        {/* Tabs & Search Bar */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div role="tablist" aria-label="Document filters" className="flex flex-wrap items-center gap-3">
            <Button
              role="tab"
              aria-selected={activeTab === 'mine'}
              variant={activeTab === 'mine' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('mine')}
            >
              MY DOCUMENTS
            </Button>
            <Button
              role="tab"
              aria-selected={activeTab === 'shared'}
              variant={activeTab === 'shared' ? 'primary' : 'secondary'}
              onClick={() => setActiveTab('shared')}
            >
              SHARED WITH ME
            </Button>
          </div>

          <div className="w-full md:w-80">
            <Input
              id="dashboard-search"
              type="search"
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              aria-label="Search documents"
              className="py-2.5"
            />
          </div>
        </section>

        {/* Document Grid or Empty State */}
        {filteredDocs.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredDocs.map((doc) => (
              <DocCard
                key={doc._id}
                doc={doc}
                onOpen={(item) => navigate(`/doc/${item._id}`)}
                onDelete={(item) => setDocToDelete(item)}
              />
            ))}
          </section>
        ) : search.trim() ? (
          <EmptyState
            title="NO MATCHING DOCUMENTS"
            description={`No documents match "${search.trim()}". Try clearing your search filter.`}
            actionLabel="CLEAR SEARCH"
            onAction={() => setSearch('')}
            iconBg="bg-primary"
          />
        ) : activeTab === 'mine' ? (
          <EmptyState
            title="NO DOCUMENTS YET"
            description="Create your first SYNCPAD document to collaborate live with Priya, Rahul, and Sneha."
            actionLabel="CREATE YOUR FIRST DOCUMENT"
            onAction={() => setIsNewModalOpen(true)}
            iconBg="bg-primary"
          />
        ) : (
          <EmptyState
            title="NO SHARED DOCUMENTS"
            description="Nothing has been shared with you yet. When teammates invite you to a pad, it will appear here."
          />
        )}
      </main>

      {/* NEW DOCUMENT Modal */}
      <Modal
        isOpen={isNewModalOpen}
        onClose={() => {
          setIsNewModalOpen(false);
          setNewTitle('');
        }}
        title="NEW DOCUMENT"
        icon={FilePlus2}
        iconBg="bg-primary"
      >
        <form onSubmit={handleCreateDocument} className="flex flex-col gap-5">
          <Input
            id="new-doc-title"
            label="Document Title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Untitled Document"
            maxLength={100}
            autoFocus
          />
          <footer className="flex items-center justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setIsNewModalOpen(false);
                setNewTitle('');
              }}
            >
              CANCEL
            </Button>
            <Button type="submit" variant="primary">
              CREATE
            </Button>
          </footer>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <ConfirmDialog
        isOpen={Boolean(docToDelete)}
        onClose={() => setDocToDelete(null)}
        onConfirm={handleConfirmDelete}
        itemName={docToDelete?.title}
      />
    </div>
  );
}
