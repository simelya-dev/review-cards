import { useState, useEffect } from 'react'
import './App.css'

// Componente separado para o card ter o próprio estado de "virado"
function Flashcard({ card, onDelete }) {
  const [isFlipped, setIsFlipped] = useState(false)

  return (
    <div className="flip-scene">
      <div
        className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        {/* Frente (Pergunta) */}
        <div className="flip-face flip-front">
          <span className="card-label">Pergunta</span>
          <p className="card-text">{card.front}</p>
          <span className="card-hint">Clique para virar</span>
          <button
            className="delete-btn"
            onClick={(e) => {
              e.stopPropagation() // evita virar o card ao clicar no X
              onDelete(card.id)
            }}
            title="Excluir card"
          >
            ✕
          </button>
        </div>

        {/* Verso (Resposta) */}
        <div className="flip-face flip-back">
          <span className="card-label">Resposta</span>
          <p className="card-text">{card.back}</p>
          <span className="card-hint">Clique para voltar</span>
        </div>
      </div>
    </div>
  )
}

function App() {
  const [folders, setFolders] = useState(() => {
    const saved = localStorage.getItem('rc_folders')
    return saved ? JSON.parse(saved) : []
  })

  const [cards, setCards] = useState(() => {
    const saved = localStorage.getItem('rc_cards')
    return saved ? JSON.parse(saved) : []
  })

  const [currentFolderId, setCurrentFolderId] = useState(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')

  useEffect(() => {
    localStorage.setItem('rc_folders', JSON.stringify(folders))
  }, [folders])

  useEffect(() => {
    localStorage.setItem('rc_cards', JSON.stringify(cards))
  }, [cards])

  const currentFolder = folders.find((f) => f.id === currentFolderId)
  const childFolders = folders.filter((f) => f.parentId === currentFolderId)
  const currentCards = cards.filter((c) => c.folderId === currentFolderId)

  function handleCreateFolder(e) {
    e.preventDefault()
    if (!newFolderName.trim()) return

    setFolders([
      ...folders,
      { id: Date.now().toString(), name: newFolderName.trim(), parentId: currentFolderId },
    ])
    setNewFolderName('')
  }

  function handleCreateCard(e) {
    e.preventDefault()
    if (!front.trim() || !back.trim() || !currentFolderId) return

    setCards([
      ...cards,
      { id: Date.now().toString(), folderId: currentFolderId, front: front.trim(), back: back.trim() },
    ])
    setFront('')
    setBack('')
  }

  function handleDeleteCard(cardId) {
    setCards(cards.filter((c) => c.id !== cardId))
  }

  function handleBack() {
    if (!currentFolder) return
    setCurrentFolderId(currentFolder.parentId)
  }

  return (
    <div className="page-bg">
      <main className="container">
        <header className="header">
          <h1>{currentFolder ? `📁 ${currentFolder.name}` : 'Review Cards'}</h1>
          {currentFolderId !== null && (
            <button className="btn-secondary" onClick={handleBack}>
              ← Voltar
            </button>
          )}
        </header>

        <form onSubmit={handleCreateFolder} className="form-row">
          <input
            type="text"
            placeholder={currentFolderId ? 'Nome da subpasta...' : 'Nova matéria / pasta...'}
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            + Criar Pasta
          </button>
        </form>

        <section className="section">
          <h2>{currentFolderId ? 'Subpastas' : 'Matérias'}</h2>
          {childFolders.length === 0 ? (
            <p className="muted">Nenhuma pasta aqui ainda.</p>
          ) : (
            <div className="folder-grid">
              {childFolders.map((folder) => (
                <button
                  key={folder.id}
                  className="folder-card"
                  onClick={() => setCurrentFolderId(folder.id)}
                >
                  <span className="folder-icon">📁</span>
                  <span>{folder.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {currentFolderId !== null && (
          <section className="section">
            <h2>Cards ({currentCards.length})</h2>

            <form onSubmit={handleCreateCard} className="card-form">
              <input
                type="text"
                placeholder="Frente (pergunta)"
                value={front}
                onChange={(e) => setFront(e.target.value)}
              />
              <input
                type="text"
                placeholder="Verso (resposta)"
                value={back}
                onChange={(e) => setBack(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                + Adicionar Card
              </button>
            </form>

            {currentCards.length === 0 ? (
              <p className="muted">Adicione seu primeiro card acima para revisar.</p>
            ) : (
              <div className="cards-grid">
                {currentCards.map((card) => (
                  <Flashcard
                    key={card.id}
                    card={card}
                    onDelete={handleDeleteCard}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  )
}

export default App