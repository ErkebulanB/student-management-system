const express = require('express');

function noteApi(notes) {
  const router = express.Router();
  router.get('/', (req, res) => res.json(notes.list(req.user)));
  router.post('/', (req, res) => {
    const note = notes.create(req.user, req.body);
    res.location('/api/notes/' + note.id).status(201).json(note);
  });
  router.get('/:id', (req, res) => res.json(notes.get(req.user, req.params.id)));
  router.put('/:id', (req, res) => res.json(notes.update(req.user, req.params.id, req.body)));
  router.delete('/:id', (req, res) => {
    notes.remove(req.user, req.params.id);
    res.status(204).end();
  });
  return router;
}

module.exports = { noteApi };
