

async function run() {
  try {
    const loginRes = await fetch('http://localhost:5000/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@school.com', password: 'Admin@123' })
    });
    const loginData = await loginRes.json();
    console.log('Login:', loginData.success);

    const teacherRes = await fetch('http://localhost:5000/api/v1/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${loginData.token}` },
      body: JSON.stringify({ name: 'Test Teacher', dateOfBirth: '2000-01-01', subject: 'Math', assignedClass: '6', assignedSection: 'A', phone: '9876543210', email: 'test@test.com' })
    });
    
    const text = await teacherRes.text();
    console.log('Teacher Add Status:', teacherRes.status);
    console.log('Teacher Add Response:', text.substring(0, 500));
  } catch(e) {
    console.error('Error:', e);
  }
}
run();
