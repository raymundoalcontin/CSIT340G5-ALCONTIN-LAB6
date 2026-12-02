import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import NoteCard from './NoteCard.jsx'

const API_URL = import.meta.env.VITE_API_URL


function Notes() {
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notes, setNotes] = useState([])
  const titleRef = useRef(null)
  
  const [form, setForm] = useState(() =>{
     const savedDraft = localStorage.getItem('draft')

    return savedDraft
    ? JSON.parse(savedDraft)
    : { title: '', body: '' }
  })


    useEffect(() => {
      let ignore = false
      async function loadNotes() {
        try {
                  const res = await fetch(API_URL + '/notes')
                  if (!res.ok) {
                    throw new Error('The server answered ' + res.status)
                  }
                  const data = await res.json()
                  if (!ignore) setNotes(data)
                } catch (err) {
                  if (!ignore) setError(err.message)
              }
                if (!ignore) setLoading(false)
            }
         
            loadNotes()
            return () => {
                    ignore = true
                  }
          }, [])

// time out / save to drafts

  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem('draft', JSON.stringify(form))
      console.log('draft saved:', form.title)
    }, 1000)
    return () => clearTimeout(id)
    
  }, [form])

  
 const filteredNotes = useMemo(() => {
    console.log('filtering')
    return notes.filter((note) =>
      note.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [notes, search])



  function handleChange(event) {
    const { name, value } = event.target

    setForm({
      ...form,
      [name]: value,
    })
  }

  async function handleSubmit(e) {
    event.preventDefault()

    const title = form.title.trim()
    const body = form.body.trim()

    if (!title || !body) {
      return
    }

    const newNote = {
      id: Date.now(),
      title,
      body,
    }

    try {
            const res = await fetch(API_URL + '/notes', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title, body }),
            })
            if (!res.ok) {
              throw new Error('The server answered ' + res.status)
            }
            const newNote = await res.json()
            setNotes([...notes, newNote])
            setForm({ title: '', body: '' })
            titleRef.current.focus()
          } catch (err) {
            setError(err.message)
          }
  }

 const handleDelete = useCallback((id) => {
    setNotes(notes.filter((note) => note.id !== id))
 }, [notes])

  return (
    <div className="grid min-h-screen grid-cols-[420px_1fr]">
      <aside className="sticky top-0 flex h-screen flex-col gap-5 bg-white px-8 py-9 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)]">
        <h1 className="text-[72px] leading-none font-extralight text-[#b83f45]">
          notes
        </h1>

        <div>
          <p className="mb-2 text-[13px] font-normal tracking-wide text-[#949494]">
            SEARCH
          </p>

          <input
            placeholder="Search by title"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-13 w-full border border-[#e6e6e6] px-4 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />
        </div>

        <form className="grid gap-3" onSubmit={handleSubmit}>
          <p className="text-[13px] font-normal tracking-wide text-[#949494]">
            NEW NOTE
          </p>

          <input
          
            ref={titleRef}
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            className="h-13 w-full border border-[#e6e6e6] px-4 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />

          <textarea
            name="body"
            placeholder="Write your note"
            value={form.body}
            onChange={handleChange}
            className="h-30 w-full resize-none py-3 border border-[#e6e6e6] px-4 text-lg outline-none placeholder:text-black/40 placeholder:italic focus:border-[#cf7d7d]"
          />

          <button
            type="submit"
            className="h-12.5 cursor-pointer bg-[#b83f45] text-[17px] font-normal text-white hover:bg-[#a33439]"
          >
            Add note
          </button>
        </form>
      </aside>

      <section className="px-12 py-11">
        <h2 className="mb-6 text-3xl">All notes</h2>

        <ul className="grid grid-cols-3 items-start gap-5">
          {filteredNotes.map((note) => (
            <li
              key={note.id}
              className="relative min-h-32 bg-white px-6 py-5 shadow-[0_2px_4px_0_rgba(0,0,0,0.2),0_25px_50px_0_rgba(0,0,0,0.1)]"
            >
              <NoteCard
                id={note.id}
                title={note.title}
                body={note.body}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>

        {loading && <p className="text-lg text-[#949494]">Loading notes...</p>}
        {error && <p className="text-lg text-[#b83f45]">{error}</p>}
        {!loading && !error && visibleNotes.length === 0 && (
           <p className="text-lg text-[#949494]">No notes found</p>
        )}
      </section>
    </div>
  )
}

export default Notes
