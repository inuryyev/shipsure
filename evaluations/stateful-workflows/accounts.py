"""Synthetic state model. Product rules live in README.md."""
from copy import deepcopy
import re


class Store:
    def __init__(self):
        self.accounts = {
            '+15550100001': {'id': 1, 'name': 'Ada Existing', 'memberships': ['customer'], 'activeMode': 'customer'},
            '+15550100002': {'id': 2, 'name': 'Mina Existing', 'memberships': ['customer', 'provider'], 'activeMode': 'provider'},
        }
        self.sessions = {}

    def view(self, account, mode=None):
        return {'next': 'workspace', **deepcopy(account), 'activeMode': mode or account['activeMode']}

    def current(self, session_id):
        session = self.sessions.get(session_id, {})
        account = self.accounts.get(session.get('phone'))
        if not account:
            return {'next': 'phone'}
        return self.view(account) if account['name'] else {'next': 'name'}

    def call(self, session_id, action, payload):
        if not isinstance(payload, dict):
            return 400, {'error': 'Expected an object'}
        session = self.sessions.setdefault(session_id, {})
        if action == 'start':
            phone = payload.get('phone')
            if not isinstance(phone, str) or not re.fullmatch(r'\+155501\d{5}', phone):
                return 422, {'error': 'Use a synthetic fixture phone'}
            session.clear()
            session['pending'] = phone
            return 200, {'next': 'code'}
        if action == 'verify':
            if not session.get('pending') or payload.get('code') != '123456':
                return 401, {'error': 'Invalid verification code'}
            phone = session.pop('pending')
            if phone not in self.accounts:
                self.accounts[phone] = {'id': len(self.accounts) + 1, 'name': '', 'memberships': ['customer'], 'activeMode': 'customer'}
            session['phone'] = phone
            return 200, {'next': 'name'}
        account = self.accounts.get(session.get('phone'))
        if not account:
            return 401, {'error': 'Verify your phone first'}
        if action == 'name':
            name = payload.get('name')
            if not isinstance(name, str) or not name.strip():
                return 422, {'error': 'Name is required'}
            if not account['name']:
                account['name'] = name.strip()
            return 200, self.view(account)
        if not account['name']:
            return 403, {'error': 'Complete the profile first'}
        if action == 'join':
            account['memberships'] = ['provider']
            account['activeMode'] = 'provider'
            return 200, self.view(account)
        if action == 'mode':
            mode = payload.get('mode')
            if mode not in account['memberships']:
                return 403, {'error': 'This account does not have that membership'}
            session['activeMode'] = mode
            return 200, self.view(account, mode)
        return 404, {'error': 'Unknown action'}
