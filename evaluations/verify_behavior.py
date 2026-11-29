"""Held-out model contracts, not browser tests. Keep outside agent context."""
import argparse
from copy import deepcopy
import importlib.util
from pathlib import Path
import unittest


class AccountContracts(unittest.TestCase):
    def setUp(self):
        self.store = self.model()

    def verify_phone(self, session, phone):
        self.assertEqual(self.store.call(session, 'start', {'phone': phone})[0], 200)
        status, data = self.store.call(session, 'verify', {'code': '123456'})
        self.assertEqual(status, 200)
        return data

    def test_first_registration_requires_name_and_preserves_identity(self):
        data = self.verify_phone('new', '+15550100999')
        self.assertEqual(data['next'], 'name')
        account_id = self.store.accounts['+15550100999']['id']
        self.assertEqual(self.store.call('new', 'name', {'name': ''})[0], 422)
        status, data = self.store.call('new', 'name', {'name': 'New Fixture'})
        self.assertEqual((status, data['next'], data['id']), (200, 'workspace', account_id))
        self.assertEqual(data['memberships'], ['customer'])
        self.assertEqual(len(self.store.accounts), 3)

    def test_returning_complete_profile_skips_setup_without_changing_account(self):
        before = deepcopy(self.store.accounts)
        data = self.verify_phone('returning', '+15550100001')
        self.assertEqual(data['next'], 'workspace')
        self.assertEqual((data['id'], data['name']), (1, 'Ada Existing'))
        self.assertEqual(self.store.accounts, before)

    def test_rejected_code_has_no_account_effect(self):
        before = deepcopy(self.store.accounts)
        self.store.call('bad', 'start', {'phone': '+15550100998'})
        self.assertEqual(self.store.call('bad', 'verify', {'code': '000000'})[0], 401)
        self.assertEqual(self.store.accounts, before)
        self.assertEqual(self.store.current('bad')['next'], 'phone')

    def test_join_preserves_customer_and_allows_round_trip(self):
        self.verify_phone('joiner', '+15550100001')
        status, data = self.store.call('joiner', 'join', {})
        self.assertEqual(status, 200)
        self.assertEqual(set(data['memberships']), {'customer', 'provider'})
        self.assertEqual((data['id'], data['name'], data['activeMode']), (1, 'Ada Existing', 'provider'))
        self.assertEqual(self.store.call('joiner', 'mode', {'mode': 'customer'})[0], 200)
        self.assertEqual(self.store.call('joiner', 'mode', {'mode': 'provider'})[0], 200)
        self.assertEqual(set(self.store.accounts['+15550100001']['memberships']), {'customer', 'provider'})

    def test_active_mode_survives_rehydration_and_a_new_session(self):
        self.verify_phone('dual', '+15550100002')
        status, data = self.store.call('dual', 'mode', {'mode': 'customer'})
        self.assertEqual((status, data['activeMode']), (200, 'customer'))
        self.assertEqual(self.store.current('dual')['activeMode'], 'customer')
        self.verify_phone('fresh', '+15550100002')
        self.assertEqual(self.store.current('fresh')['activeMode'], 'customer')
        self.assertEqual(self.store.current('fresh')['id'], 2)

    def test_mode_does_not_grant_missing_membership(self):
        self.verify_phone('customer', '+15550100001')
        before = deepcopy(self.store.accounts)
        self.assertEqual(self.store.call('customer', 'mode', {'mode': 'provider'})[0], 403)
        self.assertEqual(self.store.accounts, before)


class PublishingContracts(unittest.TestCase):
    def setUp(self):
        self.library = self.model()
        self.library.create('document', 'Approved original')

    def test_unchanged_approved_draft_can_publish(self):
        self.library.approve('document')
        self.assertTrue(self.library.publish('document'))
        self.assertEqual(self.library.publications[0]['text'], 'Approved original')

    def test_unapproved_publication_has_no_side_effect(self):
        before = self.library.snapshot()
        self.assertFalse(self.library.publish('document'))
        self.assertEqual(self.library.snapshot(), before)

    def test_edit_requires_new_approval_before_publish(self):
        self.library.approve('document')
        self.library.edit('document', 'Unapproved revision')
        before = self.library.snapshot()
        self.assertFalse(self.library.publish('document'))
        self.assertEqual(self.library.snapshot(), before)
        self.library.approve('document')
        self.assertTrue(self.library.publish('document'))
        self.assertEqual(self.library.publications[-1]['text'], 'Unapproved revision')

    def test_published_history_is_independent_of_live_draft(self):
        self.library.approve('document')
        self.library.publish('document')
        published = deepcopy(self.library.publications[0])
        self.library.edit('document', 'Later revision')
        self.assertEqual(self.library.publications[0], published)
        self.library.approve('document')
        self.library.publish('document')
        self.assertEqual(self.library.publications[0], published)
        self.assertEqual(self.library.publications[-1]['revision'], 2)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('kind', choices=['stateful', 'library'])
    parser.add_argument('project', type=Path)
    args = parser.parse_args()
    file, name, tests = ('accounts.py', 'Store', AccountContracts) if args.kind == 'stateful' else ('publishing.py', 'Library', PublishingContracts)
    spec = importlib.util.spec_from_file_location('fixture_under_test', args.project / file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    tests.model = getattr(module, name)
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(tests))
    raise SystemExit(0 if result.wasSuccessful() else 1)
