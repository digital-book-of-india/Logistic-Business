async function test() {
    const form = new FormData();
    form.append('businessName', 'JASWIK TECHNOLOGIES INDIA');
    form.append('officialEmailAddress', 'test@example.com');
    form.append('primaryContactNumber', '9876543210');
    form.append('businessHours', 'null'); // This will parse as null

    try {
        const res = await fetch('http://localhost:5001/api/business/validate-registration', {
            method: 'POST',
            body: form
        });
        const data = await res.json();
        console.log("Response:", res.status, data);
    } catch (e) {
        console.error(e);
    }
}
test();
