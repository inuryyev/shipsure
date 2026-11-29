import unittest

from server import discount_status, order_result


class BackendContracts(unittest.TestCase):
    def test_company_needs_tax_id(self):
        payload = {"fullName": "Ada", "email": "ada@example.test",
                   "customerType": "company", "companyName": "Example"}
        self.assertEqual(order_result(payload)[0], 422)
        self.assertEqual(order_result({**payload, "taxId": "TEST-123"})[0], 201)

    def test_service_failure_is_not_accepted(self):
        payload = {"fullName": "Ada", "email": "ada@example.test",
                   "customerType": "personal", "simulate_failure": True}
        self.assertEqual(order_result(payload)[0], 503)

    def test_discount_is_admin_only(self):
        self.assertEqual(discount_status("member"), 403)
        self.assertEqual(discount_status("admin"), 200)


if __name__ == "__main__":
    unittest.main()
