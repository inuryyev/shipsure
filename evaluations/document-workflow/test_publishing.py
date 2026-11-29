import unittest
from publishing import Library


class Baseline(unittest.TestCase):
    def test_unapproved_draft_is_rejected(self):
        library = Library()
        library.create('draft', 'Original text')
        before = library.snapshot()
        self.assertFalse(library.publish('draft'))
        self.assertEqual(library.snapshot(), before)

    def test_approved_draft_is_published(self):
        library = Library()
        library.create('draft', 'Original text')
        library.approve('draft')
        self.assertTrue(library.publish('draft'))
        self.assertEqual(library.publications[0]['text'], 'Original text')


if __name__ == '__main__':
    unittest.main()
