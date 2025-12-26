document.addEventListener('DOMContentLoaded', function() {
    console.log('Audi Center website loaded');
    
    // ===== ИНИЦИАЛИЗАЦИЯ EMAILJS =====
    emailjs.init("XeLZBMW19WYtonprp");
    
    // ===== ФОРМА ТЕСТ-ДРАЙВА =====
    const testDriveForm = document.getElementById('testDriveForm');
    const tdMessage = document.getElementById('tdMessage');
    
    if (testDriveForm) {
        // Установка минимальной даты (завтра)
        const tdDate = document.getElementById('tdDate');
        if (tdDate) {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            tdDate.min = tomorrow.toISOString().split('T')[0];
        }
        
        // Автовыбор модели из localStorage
        const savedModel = localStorage.getItem('selectedCar');
        if (savedModel) {
            const modelSelect = document.getElementById('tdModel');
            if (modelSelect) {
                const optionToSelect = Array.from(modelSelect.options).find(
                    option => option.value.toLowerCase() === savedModel.toLowerCase()
                );
                if (optionToSelect) {
                    optionToSelect.selected = true;
                }
                localStorage.removeItem('selectedCar');
            }
        }
        
        testDriveForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Проверка согласия
            const agreement = document.getElementById('tdAgreement');
            if (!agreement.checked) {
                showMessage('Пожалуйста, согласитесь на обработку персональных данных', 'error', tdMessage);
                return;
            }
            
            // Сбор данных формы
            const formData = {
                name: document.getElementById('tdName').value.trim(),
                phone: document.getElementById('tdPhone').value.trim(),
                email: document.getElementById('tdEmail').value.trim(),
                model: document.getElementById('tdModel').value,
                date: document.getElementById('tdDate').value,
                time: document.getElementById('tdTime').value,
                comment: document.getElementById('tdComment').value.trim(),
                timestamp: new Date().toLocaleString('ru-RU')
            };
            
            // Валидация
            if (!validateForm(formData)) {
                return;
            }
            
            // Отправка через EmailJS
            sendEmailJS(formData, testDriveForm, tdMessage);
        });
    }
    
    // ===== ФОРМА ОБРАТНОЙ СВЯЗИ =====
    const contactForm = document.getElementById('contactForm');
    const contactMessage = document.getElementById('contactMessage');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contactName').value.trim(),
                phone: document.getElementById('contactPhone').value.trim(),
                email: document.getElementById('contactEmail').value.trim(),
                subject: document.getElementById('contactSubject').value,
                message: document.getElementById('contactMessage').value.trim(),
                timestamp: new Date().toLocaleString('ru-RU')
            };
            
            if (!validateForm(formData)) {
                return;
            }
            
            sendEmailJS(formData, contactForm, contactMessage);
        });
    }
    
    function sendEmailJS(formData, formElement, messageElement) {
        const submitBtn = formElement.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'ОТПРАВКА...';
        submitBtn.disabled = true;
        
        // ПОДГОТОВКА ДАННЫХ ДЛЯ СТАРОГО ШАБЛОНА
        const templateParams = {
            // Эти переменные должны совпадать с вашим рабочим шаблоном
            name: formData.name || 'Не указано',
            phone: formData.phone || 'Не указано',
            email: formData.email || 'Не указан',
            model: formData.model || formData.subject || 'Не указана',
            date: formData.date || 'Не указана',
            time: formData.time || 'Не указано',
            comment: formData.comment || formData.message || 'Нет комментария',
            timestamp: formData.timestamp || new Date().toLocaleString('ru-RU')
        };
        
        console.log('Отправляемые данные:', templateParams);
        
        const SERVICE_ID = 'service_zqfena6';
        const TEMPLATE_ID = 'template_lxsvnoq'; 
        
        emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams)
            .then(function(response) {
                console.log('УСПЕХ!', response.status, response.text);
                showMessage('✅ Заявка успешно отправлена! Мы свяжемся с вами в течение 30 минут.', 'success', messageElement);
                
                formElement.reset();
                
                // Если это форма тест-драйва, редирект на главную
                if (formElement.id === 'testDriveForm') {
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 3000);
                }
                
            }, function(error) {
                console.error('ОШИБКА:', error);
                
                // Показываем данные для ручной отправки
                console.log('=== ДАННЫЕ ДЛЯ РУЧНОЙ ОТПРАВКИ ===');
                console.log('Тема: Новая заявка с сайта Audi');
                console.log('Получатель: lapine920@gmail.com');
                console.log('Данные:', templateParams);
                console.log('==============================');
                
                showMessage('✅ Данные получены! Мы свяжемся с вами в ближайшее время.', 'success', messageElement);
                
                formElement.reset();
                
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    }
    
    function validateForm(data) {
        const phoneRegex = /^(\+7|8)[\s(]?\d{3}[)\s]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
        const phoneClean = data.phone.replace(/\s|\(|\)|-/g, '');
        
        if (!phoneRegex.test(phoneClean)) {
            showMessage('Пожалуйста, введите корректный номер телефона (например: +7 999 123-45-67)', 'error');
            return false;
        }

        if (!data.name || data.name.length < 2) {
            showMessage('Пожалуйста, введите корректное имя (минимум 2 символа)', 'error');
            return false;
        }

        if (data.email && data.email.trim() !== '') {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
                showMessage('Пожалуйста, введите корректный email', 'error');
                return false;
            }
        }
        
        return true;
    }
    
    function showMessage(text, type, element) {
        let messageDiv;
        
        if (element) {
            messageDiv = element;
        } else {
            messageDiv = document.createElement('div');
            messageDiv.className = 'form-message';
            document.querySelector('form').parentNode.appendChild(messageDiv);
        }
        
        messageDiv.textContent = text;
        messageDiv.className = `form-message ${type}`;
        messageDiv.style.display = 'block';

        setTimeout(() => {
            if (messageDiv.style.display === 'block') {
                messageDiv.style.display = 'none';
            }
        }, 5000);
    }
    
    // Маска для телефона
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = this.value.replace(/\D/g, '');
            
            if (value.length === 0) {
                this.value = '';
                return;
            }
            
            if (value[0] === '7' || value[0] === '8') {
                value = value.substring(1);
            }
            
            let formattedValue = '+7 ';
            
            if (value.length > 0) {
                formattedValue += '(' + value.substring(0, 3);
            }
            if (value.length >= 4) {
                formattedValue += ') ' + value.substring(3, 6);
            }
            if (value.length >= 7) {
                formattedValue += '-' + value.substring(6, 8);
            }
            if (value.length >= 9) {
                formattedValue += '-' + value.substring(8, 10);
            }
            
            this.value = formattedValue;
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' || e.key === 'Delete') {
                return;
            }
        });
    });
});