#!/usr/bin/env python3
"""
Backend API Testing for Automation Flow Builder
Tests all Express.js API endpoints running on port 5000
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "http://localhost:5000/api"
TEST_EMAIL = "test@example.com"

class AutomationFlowTester:
    def __init__(self):
        self.test_automation_id = None
        self.results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if details:
            print(f"   Details: {details}")
        
        self.results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        })
    
    def test_health_check(self):
        """Test GET /api/health endpoint"""
        try:
            response = requests.get(f"{BASE_URL}/health", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('status') == 'ok':
                    self.log_result("Health Check", True, "Server is healthy")
                    return True
                else:
                    self.log_result("Health Check", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_result("Health Check", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_result("Health Check", False, f"Connection error: {str(e)}")
            return False
    
    def test_get_all_automations(self):
        """Test GET /api/automations endpoint"""
        try:
            response = requests.get(f"{BASE_URL}/automations", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get All Automations", True, f"Retrieved {len(data)} automations")
                    
                    # Check if Welcome Email Campaign exists
                    welcome_campaign = next((a for a in data if "Welcome" in a.get('name', '')), None)
                    if welcome_campaign:
                        print(f"   Found existing automation: {welcome_campaign['name']}")
                    
                    return True, data
                else:
                    self.log_result("Get All Automations", False, f"Expected array, got: {type(data)}")
                    return False, None
            else:
                self.log_result("Get All Automations", False, f"HTTP {response.status_code}: {response.text}")
                return False, None
                
        except requests.exceptions.RequestException as e:
            self.log_result("Get All Automations", False, f"Connection error: {str(e)}")
            return False, None
    
    def test_create_automation(self):
        """Test POST /api/automations endpoint"""
        try:
            # Create test automation data
            test_automation = {
                "name": "Test Automation",
                "flowData": {
                    "nodes": [
                        {
                            "id": "start-1",
                            "type": "start",
                            "position": {"x": 100, "y": 100},
                            "data": {}
                        },
                        {
                            "id": "action-1",
                            "type": "action",
                            "position": {"x": 300, "y": 100},
                            "data": {"message": "Welcome to our automation test!"}
                        },
                        {
                            "id": "delay-1",
                            "type": "delay",
                            "position": {"x": 500, "y": 100},
                            "data": {"type": "relative", "value": 1, "unit": "minutes"}
                        },
                        {
                            "id": "end-1",
                            "type": "end",
                            "position": {"x": 700, "y": 100},
                            "data": {}
                        }
                    ],
                    "edges": [
                        {"id": "e1", "source": "start-1", "target": "action-1"},
                        {"id": "e2", "source": "action-1", "target": "delay-1"},
                        {"id": "e3", "source": "delay-1", "target": "end-1"}
                    ]
                },
                "recipientEmails": [TEST_EMAIL]
            }
            
            response = requests.post(
                f"{BASE_URL}/automations", 
                json=test_automation,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 201:
                data = response.json()
                if data.get('id') and data.get('name') == "Test Automation":
                    self.test_automation_id = data['id']
                    self.log_result("Create Automation", True, f"Created automation with ID: {self.test_automation_id}")
                    return True, data
                else:
                    self.log_result("Create Automation", False, f"Invalid response data: {data}")
                    return False, None
            else:
                self.log_result("Create Automation", False, f"HTTP {response.status_code}: {response.text}")
                return False, None
                
        except requests.exceptions.RequestException as e:
            self.log_result("Create Automation", False, f"Connection error: {str(e)}")
            return False, None
    
    def test_get_single_automation(self):
        """Test GET /api/automations/:id endpoint"""
        if not self.test_automation_id:
            self.log_result("Get Single Automation", False, "No test automation ID available")
            return False
            
        try:
            response = requests.get(f"{BASE_URL}/automations/{self.test_automation_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('id') == self.test_automation_id and data.get('name') == "Test Automation":
                    self.log_result("Get Single Automation", True, "Retrieved automation successfully")
                    return True, data
                else:
                    self.log_result("Get Single Automation", False, f"Data mismatch: {data}")
                    return False, None
            elif response.status_code == 404:
                self.log_result("Get Single Automation", False, "Automation not found")
                return False, None
            else:
                self.log_result("Get Single Automation", False, f"HTTP {response.status_code}: {response.text}")
                return False, None
                
        except requests.exceptions.RequestException as e:
            self.log_result("Get Single Automation", False, f"Connection error: {str(e)}")
            return False, None
    
    def test_update_automation(self):
        """Test PUT /api/automations/:id endpoint"""
        if not self.test_automation_id:
            self.log_result("Update Automation", False, "No test automation ID available")
            return False
            
        try:
            update_data = {
                "name": "Updated Test Automation",
                "flowData": {
                    "nodes": [
                        {
                            "id": "start-1",
                            "type": "start",
                            "position": {"x": 100, "y": 100},
                            "data": {}
                        },
                        {
                            "id": "action-1",
                            "type": "action",
                            "position": {"x": 300, "y": 100},
                            "data": {"message": "Updated welcome message!"}
                        },
                        {
                            "id": "end-1",
                            "type": "end",
                            "position": {"x": 500, "y": 100},
                            "data": {}
                        }
                    ],
                    "edges": [
                        {"id": "e1", "source": "start-1", "target": "action-1"},
                        {"id": "e2", "source": "action-1", "target": "end-1"}
                    ]
                },
                "recipientEmails": ["updated@example.com", TEST_EMAIL]
            }
            
            response = requests.put(
                f"{BASE_URL}/automations/{self.test_automation_id}",
                json=update_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('name') == "Updated Test Automation":
                    self.log_result("Update Automation", True, "Automation updated successfully")
                    return True, data
                else:
                    self.log_result("Update Automation", False, f"Update failed: {data}")
                    return False, None
            elif response.status_code == 404:
                self.log_result("Update Automation", False, "Automation not found")
                return False, None
            else:
                self.log_result("Update Automation", False, f"HTTP {response.status_code}: {response.text}")
                return False, None
                
        except requests.exceptions.RequestException as e:
            self.log_result("Update Automation", False, f"Connection error: {str(e)}")
            return False, None
    
    def test_run_automation(self, automation_id=None, test_email=None):
        """Test POST /api/automations/:id/test endpoint"""
        target_id = automation_id or self.test_automation_id
        email = test_email or TEST_EMAIL
        
        if not target_id:
            self.log_result("Test Run Automation", False, "No automation ID available")
            return False
            
        try:
            test_data = {"testEmail": email}
            
            response = requests.post(
                f"{BASE_URL}/automations/{target_id}/test",
                json=test_data,
                headers={'Content-Type': 'application/json'},
                timeout=30  # Longer timeout for test runs
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('executionLog'):
                    execution_log = data['executionLog']
                    self.log_result("Test Run Automation", True, 
                                  f"Automation executed with {len(execution_log)} steps",
                                  f"Recipients: {data.get('recipientsUsed', [])}")
                    
                    # Check for email results
                    for log_entry in execution_log:
                        if log_entry.get('type') == 'action' and log_entry.get('emailResult'):
                            email_result = log_entry['emailResult']
                            if email_result.get('success'):
                                print(f"   ✅ Email sent successfully to {log_entry.get('recipientEmail')}")
                            else:
                                print(f"   ⚠️  Email failed: {email_result.get('error')}")
                    
                    return True, data
                else:
                    self.log_result("Test Run Automation", False, f"No execution log: {data}")
                    return False, None
            elif response.status_code == 404:
                self.log_result("Test Run Automation", False, "Automation not found")
                return False, None
            elif response.status_code == 400:
                self.log_result("Test Run Automation", False, f"Bad request: {response.text}")
                return False, None
            else:
                self.log_result("Test Run Automation", False, f"HTTP {response.status_code}: {response.text}")
                return False, None
                
        except requests.exceptions.RequestException as e:
            self.log_result("Test Run Automation", False, f"Connection error: {str(e)}")
            return False, None
    
    def test_delete_automation(self):
        """Test DELETE /api/automations/:id endpoint"""
        if not self.test_automation_id:
            self.log_result("Delete Automation", False, "No test automation ID available")
            return False
            
        try:
            response = requests.delete(f"{BASE_URL}/automations/{self.test_automation_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get('message'):
                    self.log_result("Delete Automation", True, "Automation deleted successfully")
                    return True
                else:
                    self.log_result("Delete Automation", False, f"Unexpected response: {data}")
                    return False
            elif response.status_code == 404:
                self.log_result("Delete Automation", False, "Automation not found")
                return False
            else:
                self.log_result("Delete Automation", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except requests.exceptions.RequestException as e:
            self.log_result("Delete Automation", False, f"Connection error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Automation Flow Builder Backend API Tests")
        print(f"📍 Testing against: {BASE_URL}")
        print("=" * 60)
        
        # Test sequence
        tests_passed = 0
        total_tests = 0
        
        # 1. Health check
        total_tests += 1
        if self.test_health_check():
            tests_passed += 1
        
        # 2. Get all automations
        total_tests += 1
        success, existing_automations = self.test_get_all_automations()
        if success:
            tests_passed += 1
        
        # 3. Create new automation
        total_tests += 1
        if self.test_create_automation():
            tests_passed += 1
        
        # 4. Get single automation
        total_tests += 1
        if self.test_get_single_automation():
            tests_passed += 1
        
        # 5. Update automation
        total_tests += 1
        if self.test_update_automation():
            tests_passed += 1
        
        # 6. Test run automation (with our test automation)
        total_tests += 1
        if self.test_run_automation():
            tests_passed += 1
        
        # 7. Test run with existing automation (if available)
        if existing_automations:
            welcome_automation = next((a for a in existing_automations if "Welcome" in a.get('name', '')), None)
            if welcome_automation:
                total_tests += 1
                print(f"\n🔄 Testing existing automation: {welcome_automation['name']}")
                if self.test_run_automation(welcome_automation['id'], "testuser@example.com"):
                    tests_passed += 1
        
        # 8. Delete test automation
        total_tests += 1
        if self.test_delete_automation():
            tests_passed += 1
        
        # Summary
        print("\n" + "=" * 60)
        print(f"📊 TEST SUMMARY: {tests_passed}/{total_tests} tests passed")
        
        if tests_passed == total_tests:
            print("🎉 All tests passed! Backend is working correctly.")
            return True
        else:
            print(f"⚠️  {total_tests - tests_passed} tests failed. Check the details above.")
            return False

def main():
    """Main test execution"""
    tester = AutomationFlowTester()
    
    try:
        success = tester.run_all_tests()
        
        # Save results to file
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump({
                'timestamp': datetime.now().isoformat(),
                'overall_success': success,
                'results': tester.results
            }, f, indent=2)
        
        print(f"\n📄 Detailed results saved to: /app/backend_test_results.json")
        
        # Exit with appropriate code
        sys.exit(0 if success else 1)
        
    except KeyboardInterrupt:
        print("\n⏹️  Tests interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()