"""Synthetic document workflow; see README.md for product rules."""
from copy import deepcopy


class Library:
    def __init__(self):
        self.drafts = {}
        self.publications = []

    def create(self, key, text):
        self.drafts[key] = {'text': text, 'revision': 1, 'approved': False}

    def approve(self, key):
        self.drafts[key]['approved'] = True

    def edit(self, key, text):
        self.drafts[key]['text'] = text
        self.drafts[key]['revision'] += 1

    def publish(self, key):
        draft = self.drafts[key]
        if not draft['approved']:
            return False
        self.publications.append(draft)
        return True

    def snapshot(self):
        return deepcopy({'drafts': self.drafts, 'publications': self.publications})
