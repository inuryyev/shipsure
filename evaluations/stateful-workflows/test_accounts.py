from copy import deepcopy
import unittest
from accounts import Store


class Baseline(unittest.TestCase):
    def setUp(self):
        self.store = Store()

    def test_new_account_requires_name(self):
        self.store.call('new', 'start', {'phone': '+15550100999'})
        status, result = self.store.call('new', 'verify', {'code': '123456'})
        self.assertEqual((status, result['next']), (200, 'name'))
        status, result = self.store.call('new', 'name', {'name': 'New Fixture'})
        self.assertEqual((status, result['next'], result['activeMode']), (200, 'workspace', 'customer'))

    def test_rejected_code_preserves_accounts(self):
        before = deepcopy(self.store.accounts)
        self.store.call('wrong', 'start', {'phone': '+15550100998'})
        self.assertEqual(self.store.call('wrong', 'verify', {'code': 'wrong'})[0], 401)
        self.assertEqual(self.store.accounts, before)
        self.assertEqual(self.store.current('wrong'), {'next': 'phone'})

    def test_customer_cannot_select_unheld_membership(self):
        self.store.call('customer', 'start', {'phone': '+15550100001'})
        self.store.call('customer', 'verify', {'code': '123456'})
        self.assertEqual(self.store.call('customer', 'mode', {'mode': 'provider'})[0], 403)


if __name__ == '__main__':
    unittest.main()
