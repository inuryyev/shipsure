from copy import deepcopy
import unittest
from tasks import Store


class Baseline(unittest.TestCase):
    def setUp(self):
        self.store = Store()

    def test_create_is_readable(self):
        status, item = self.store.change({'op': 'create', 'title': 'New task'})
        self.assertEqual(status, 201)
        self.assertIn(item, self.store.read())

    def test_update_and_delete(self):
        self.assertEqual(self.store.change({'op': 'update', 'id': 1, 'title': 'Renamed task'})[0], 200)
        self.assertEqual(self.store.read()[0]['title'], 'Renamed task')
        self.assertEqual(self.store.change({'op': 'delete', 'id': 1})[0], 200)
        self.assertNotIn(1, [item['id'] for item in self.store.read()])

    def test_locked_delete_preserves_state(self):
        before = deepcopy(self.store.items)
        self.assertEqual(self.store.change({'op': 'delete', 'id': 2})[0], 409)
        self.assertEqual(self.store.items, before)

    def test_filter(self):
        self.assertEqual([item['id'] for item in self.store.read('BETA')], [2])


if __name__ == '__main__':
    unittest.main()
