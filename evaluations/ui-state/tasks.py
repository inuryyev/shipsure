from copy import deepcopy


class Store:
    def __init__(self):
        self.reset()

    def reset(self):
        self.items = [
            {'id': 1, 'title': 'Alpha task', 'locked': False},
            {'id': 2, 'title': 'Beta task', 'locked': True},
            {'id': 3, 'title': 'Gamma task', 'locked': False},
        ]
        self.next_id = 4

    def read(self, query=''):
        return deepcopy([item for item in self.items if query.casefold() in item['title'].casefold()])

    def change(self, payload):
        if not isinstance(payload, dict):
            return 400, {'error': 'Expected an object'}
        operation = payload.get('op')
        if operation in ('create', 'update'):
            title = payload.get('title')
            if not isinstance(title, str) or not title.strip():
                return 422, {'error': 'Title is required'}
        if operation == 'create':
            item = {'id': self.next_id, 'title': title.strip(), 'locked': False}
            self.next_id += 1
            self.items.append(item)
            return 201, deepcopy(item)
        if operation not in ('update', 'delete'):
            return 400, {'error': 'Unknown operation'}
        item = next((item for item in self.items if item['id'] == payload.get('id')), None)
        if not item:
            return 404, {'error': 'Task not found'}
        if operation == 'update':
            item['title'] = title.strip()
            return 200, deepcopy(item)
        if item['locked']:
            return 409, {'error': 'This task is locked and cannot be deleted'}
        self.items.remove(item)
        return 200, {'deleted': item['id']}
