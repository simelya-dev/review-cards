import { useState, useEffect } from 'react'
import './App.css'

import { supabase } from './supabaseClient'
import Auth from './Auth'

function Flashcard({ card, onDelete }) {
  const [isFlipped, setIsFlipped] = useState(false)
  return (


    <div className="flip-scene">
      <div
        className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className="flip-face flip-front">
          <span className="card-label">Pergunta</span>
          <p className="card-text">{card.front}</p>
          <span className="card-hint">Clique para virar</span>
          <button
            className="delete-btn"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(card.id)
            }}
            title="Excluir card"
          >
            ✕
          </button>
        </div>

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
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('rc_tasks')
    return saved ? JSON.parse(saved) : []
  })
  const [taskText, setTaskText] = useState('')
  const [taskDate, setTaskDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0] 
  })
  const [calDate, setCalDate] = useState(new Date())

  const [currentFolderId, setCurrentFolderId] = useState(null)
  const [newFolderName, setNewFolderName] = useState('')
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')

  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
   const [menuOpen, setMenuOpen] = useState(false)


  useEffect(() => {
    localStorage.setItem('rc_folders', JSON.stringify(folders))
  }, [folders])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    localStorage.setItem('rc_cards', JSON.stringify(cards))
  }, [cards])

  useEffect(() => {
    localStorage.setItem('rc_tasks', JSON.stringify(tasks))
  }, [tasks])

  const currentFolder = folders.find((f) => f.id === currentFolderId)
  const childFolders = folders.filter((f) => f.parentId === currentFolderId)
  const currentCards = cards.filter((c) => c.folderId === currentFolderId)

  // Estatísticas para preencher a tela inicial
  const rootFoldersCount = folders.filter((f) => f.parentId === null).length
  const subfoldersCount = folders.filter((f) => f.parentId !== null).length
  const totalCardsCount = cards.length

  // Montar caminho (breadcrumb) ex: Início / Matemática / Potência
  function getBreadcrumb() {
    const path = []
    let folder = currentFolder
    while (folder) {
      path.unshift(folder)
      folder = folders.find((f) => f.id === folder.parentId)
    }
    return path
  }

  function countItemsInFolder(folderId) {
    const subCount = folders.filter((f) => f.parentId === folderId).length
    const cardCount = cards.filter((c) => c.folderId === folderId).length
    return { subCount, cardCount }
  }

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

  function handleDeleteFolder(e, folderId) {
    e.stopPropagation()
    setFolders(folders.filter((f) => f.id !== folderId && f.parentId !== folderId))
    setCards(cards.filter((c) => c.folderId !== folderId))
  }

  function handleBack() {
    if (!currentFolder) return
    setCurrentFolderId(currentFolder.parentId)
  }

  function handleAddTask(e) {
    e.preventDefault()
    if (!taskText.trim()) return

    setTasks([
      ...tasks,
      {
        id: Date.now().toString(),
        text: taskText.trim(),
        date: taskDate,
        done: false,
      },
    ])
    setTaskText('')
  }

  function handleToggleTask(taskId) {
    setTasks(
      tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
    )
  }

  function handleDeleteTask(taskId) {
    setTasks(tasks.filter((t) => t.id !== taskId))
  }

  // Helpers do Mini Calendário
  const year = calDate.getFullYear()
  const month = calDate.getMonth()
  const monthName = calDate.toLocaleDateString('pt-BR', {
    month: 'long',
    year: 'numeric',
  })
  const firstDayOfWeek = new Date(year, month, 1).getDay() // 0 = Dom
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const todayStr = new Date().toISOString().split('T')[0]

  const calendarDays = []
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null)
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d)

  function formatDateStr(day) {
    const m = String(month + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${year}-${m}-${d}`
  }

  function formatShortDate(dateStr) {
    if (!dateStr) return ''
    const [, m, d] = dateStr.split('-')
    return `${d}/${m}`
  }

  const breadcrumb = getBreadcrumb()

  if (authLoading) return null


  const user = session?.user ?? null
  const userName = user?.user_metadata?.full_name || user?.email
  const userAvatar = user?.user_metadata?.avatar_url

 async function handleGoogleLogin() {
  await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  })
}

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  async function handleDeleteAccount() {
  const confirmed = window.confirm(
    'Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita.'
  )
  if (!confirmed) return

  const { error } = await supabase.rpc('delete_user')

  if (error) {
    alert('Não foi possível excluir a conta. Tente novamente.')
    return
  }

  setMenuOpen(false)
  await supabase.auth.signOut()
}

  return (


    <div className="page-bg">
      <div className="container">
        {/* Topo / Header */}
        <header className="top-header">
          <div>
            <span className="badge">📚 Review Cards</span>
            <h1>Review Cards</h1>
          </div>

          <div className="account-corner">
            {user ? (
              <div className="account-menu-wrapper">
                <button
                  type="button"
                  className="account-chip"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-expanded={menuOpen}
                  aria-label="Menu da conta"
                >
                  {userAvatar && (
                    <img
                      src={userAvatar}
                      alt={userName}
                      className="user-avatar"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span className="account-chip-label">{userName}</span>
                </button>

                {menuOpen && (
                  <div className="account-dropdown">
                    <button
                      type="button"
                      className="dropdown-item"
                      onClick={() => {
                        setMenuOpen(false)
                        handleLogout()
                      }}
                    >
                      Sair
                    </button>
                    <hr className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item dropdown-danger"
                      onClick={handleDeleteAccount}
                    >
                      Excluir conta
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="btn-login-pill"
                onClick={handleGoogleLogin}
              >
                Entrar
              </button>
            )}
          </div>
        </header>

        {/* Navegação (Breadcrumb) */}
        {currentFolderId !== null && (
          <nav className="breadcrumb">
            <button onClick={() => setCurrentFolderId(null)}>Início</button>
            {breadcrumb.map((item) => (
              <span key={item.id} className="breadcrumb-item">
                <span className="sep">/</span>
                <button onClick={() => setCurrentFolderId(item.id)}>
                  {item.name}
                </button>
              </span>
            ))}
          </nav>
        )}

        {/* Cards de resumo na tela inicial */}
        {currentFolderId === null && (
          <section className="stats-grid">
            <div className="stat-card">
              <span className="stat-icon">📘</span>
              <div>
                <strong>{rootFoldersCount}</strong>
                <span>{rootFoldersCount === 1 ? 'Matéria' : 'Matérias'}</span>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">📂</span>
              <div>
                <strong>{subfoldersCount}</strong>
                <span>{subfoldersCount === 1 ? 'Subpasta' : 'Subpastas'}</span>
              </div>
            </div>
            <div className="stat-card">
              <span className="stat-icon">🃏</span>
              <div>
                <strong>{totalCardsCount}</strong>
                <span>{totalCardsCount === 1 ? 'Card criado' : 'Cards criados'}</span>
              </div>
            </div>
          </section>
        )}

        {/* Painel principal */}
        <main className="panel">
          <div className="panel-header">
            <h2>{currentFolderId ? 'Subpastas' : 'Suas Matérias'}</h2>
          </div>

          <form onSubmit={handleCreateFolder} className="form-row">
            <input
              type="text"
              placeholder={
                currentFolderId
                  ? 'Ex: Potência, Verbos, Orientação a Objetos...'
                  : 'Ex: Matemática, Java, Inglês...'
              }
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
            />
            <button type="submit" className="btn-primary">
              + Criar {currentFolderId ? 'Subpasta' : 'Matéria'}
            </button>
          </form>

          {childFolders.length === 0 ? (
            <div className="empty-state">
              <span>📁</span>
              <p>Nenhuma {currentFolderId ? 'subpasta' : 'matéria'} criada ainda.</p>
            </div>
          ) : (
            <div className="folder-grid">
              {childFolders.map((folder) => {
                const { subCount, cardCount } = countItemsInFolder(folder.id)
                return (
                  <div
                    key={folder.id}
                    className="folder-card"
                    onClick={() => setCurrentFolderId(folder.id)}
                  >
                    <div className="folder-top">
                      <span className="folder-icon">📁</span>
                      <button
                        className="folder-delete"
                        onClick={(e) => handleDeleteFolder(e, folder.id)}
                        title="Excluir pasta"
                      >
                        ✕
                      </button>
                    </div>
                    <strong className="folder-name">{folder.name}</strong>
                    <span className="folder-meta">
                      {subCount} {subCount === 1 ? 'subpasta' : 'subpastas'} · {cardCount}{' '}
                      {cardCount === 1 ? 'card' : 'cards'}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </main>

        {/* Agendinha + Mini Calendário (só na tela inicial) */}
        {currentFolderId === null && (
          <section className="agenda-layout">
            {/* Coluna Esquerda: Agendinha */}
            <div className="panel agenda-panel">
              <div className="panel-header">
                <h2>Agendinha de Estudos</h2>
              </div>

              <form onSubmit={handleAddTask} className="task-form">
                <input
                  type="text"
                  placeholder="Ex: Revisar Potência, lista de Java..."
                  value={taskText}
                  onChange={(e) => setTaskText(e.target.value)}
                />
                <input
                  type="date"
                  className="task-date-input"
                  value={taskDate}
                  onChange={(e) => setTaskDate(e.target.value)}
                />
                <button type="submit" className="btn-primary">
                  +
                </button>
              </form>

              {tasks.length === 0 ? (
                <div className="empty-state compact">
                  <p>Nenhuma tarefa agendada ainda.</p>
                </div>
              ) : (
                <ul className="task-list">
                  {tasks
                    .slice()
                    .sort((a, b) => (a.date || '').localeCompare(b.date || ''))
                    .map((task) => (
                      <li
                        key={task.id}
                        className={`task-item ${task.done ? 'is-done' : ''}`}
                      >
                        <label className="task-check">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() => handleToggleTask(task.id)}
                          />
                          <span>{task.text}</span>
                        </label>
                        <div className="task-right">
                          {task.date && (
                            <span className="task-badge">
                              {formatShortDate(task.date)}
                            </span>
                          )}
                          <button
                            className="folder-delete"
                            onClick={() => handleDeleteTask(task.id)}
                            title="Remover tarefa"
                          >
                            ✕
                          </button>
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            {/* Coluna Direita: Mini Calendário */}
            <div className="panel calendar-panel">
              <div className="cal-header">
                <button
                  type="button"
                  className="cal-nav"
                  onClick={() => setCalDate(new Date(year, month - 1, 1))}
                >
                  ‹
                </button>
                <span className="cal-title">{monthName}</span>
                <button
                  type="button"
                  className="cal-nav"
                  onClick={() => setCalDate(new Date(year, month + 1, 1))}
                >
                  ›
                </button>
              </div>

              <div className="cal-weekdays">
                {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((d, i) => (
                  <span key={i}>{d}</span>
                ))}
              </div>

              <div className="cal-grid">
                {calendarDays.map((day, idx) => {
                  if (!day) return <span key={idx} />
                  const dateStr = formatDateStr(day)
                  const isToday = dateStr === todayStr
                  const isSelected = dateStr === taskDate
                  const hasTask = tasks.some(
                    (t) => t.date === dateStr && !t.done
                  )

                  return (
                    <button
                      type="button"
                      key={idx}
                      className={`cal-day ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''
                        }`}
                      onClick={() => setTaskDate(dateStr)}
                    >
                      {day}
                      {hasTask && <span className="cal-dot" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* Seção de Cards dentro da pasta */}
        {currentFolderId !== null && (
          <section className="panel">
            <div className="panel-header">
              <h2>Flashcards ({currentCards.length})</h2>
            </div>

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
              <div className="empty-state">
                <span>🃏</span>
                <p>Adicione seu primeiro card acima para começar a revisar.</p>
              </div>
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
      </div>
    </div>
  )
}

export default App