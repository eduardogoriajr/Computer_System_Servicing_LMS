const DB_KEY = 'learn2buildit_db';

const LMS_DB = {
    load() {
        try {
            const raw = localStorage.getItem(DB_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object' && parsed.users) {
                    return parsed;
                }
            }
        } catch {
            // Fall through to default structure
        }
        return { currentUser: null, users: {} };
    },
    save(db) {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    },
    hashPassword(pw) {
        // Simple deterministic hash for client-side demo storage (never stores plaintext)
        let hash = 5381;
        for (let i = 0; i < pw.length; i++) {
            hash = ((hash << 5) + hash) + pw.charCodeAt(i);
        }
        return `h_${hash >>> 0}`;
    },
    getCurrentUsername() {
        return this.load().currentUser;
    },
    getCurrentUser() {
        const db = this.load();
        if (!db.currentUser || !db.users[db.currentUser]) return null;
        return db.users[db.currentUser];
    },
    register(username, email, password) {
        const db = this.load();
        if (db.users[username]) {
            return { ok: false, error: 'Username already exists. Please log in.' };
        }
        db.users[username] = {
            username,
            email,
            passwordHash: this.hashPassword(password),
            isPremium: false,
            createdAt: new Date().toISOString(),
            progress: {
                quiz1Score: null,
                quiz2Score: null,
                quiz3Score: null,
                quiz4Done: false
            }
        };
        db.currentUser = username;
        this.save(db);
        return { ok: true, user: db.users[username] };
    },
    login(username, password) {
        const db = this.load();
        const user = db.users[username];
        if (!user) {
            return { ok: false, error: 'Account not found. Please register first.' };
        }
        if (user.passwordHash !== this.hashPassword(password)) {
            return { ok: false, error: 'Incorrect password.' };
        }
        db.currentUser = username;
        this.save(db);
        return { ok: true, user };
    },
    logout() {
        const db = this.load();
        db.currentUser = null;
        this.save(db);
    },
    setPremium(isPremium) {
        const db = this.load();
        if (!db.currentUser || !db.users[db.currentUser]) return;
        db.users[db.currentUser].isPremium = Boolean(isPremium);
        this.save(db);
    },
    setProgress(key, value) {
        const db = this.load();
        if (!db.currentUser || !db.users[db.currentUser]) return;
        if (!db.users[db.currentUser].progress) {
            db.users[db.currentUser].progress = {};
        }
        db.users[db.currentUser].progress[key] = value;
        this.save(db);
    }
};

function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3200);
}

document.addEventListener('DOMContentLoaded', () => {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const isLandingPage = document.body.dataset.page === 'landing' || currentPage.toLowerCase() === 'index.html' || currentPage === '';
    const activeUser = LMS_DB.getCurrentUser();

    // Auth Guard: require login/registration before accessing LMS pages
    if (!isLandingPage && !activeUser) {
        window.location.replace('index.html');
        return;
    }

    // 1. Mobile Navigation Toggle & Active Link Highlight
    const navToggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('header nav');
    if (navToggle && nav) {
        navToggle.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    document.querySelectorAll('header nav ul li a').forEach(link => {
        const href = link.getAttribute('href');
        const isExerciseSubpage = /^quiz[1-4]\.html$/i.test(currentPage) && href === 'Exercise.html';
        if (href && (href.toLowerCase() === currentPage.toLowerCase() || isExerciseSubpage)) {
            link.classList.add('active');
        }
    });

    // 2. Landing / Index Page: Continue Session, Login & Register
    const continueBanner = document.getElementById('continue-session');
    const continueUsername = document.getElementById('continue-username');
    if (continueBanner && continueUsername && activeUser) {
        continueUsername.textContent = activeUser.username;
        continueBanner.classList.remove('hidden');
    }

    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = loginForm.querySelector('input[type="text"]').value.trim();
            const password = loginForm.querySelector('input[type="password"]').value.trim();

            if (!username || !password) {
                showToast('Please enter both username and password.', 'error');
                return;
            }

            const result = LMS_DB.login(username, password);
            if (!result.ok) {
                showToast(result.error, 'error');
                return;
            }

            showToast(`Welcome back, ${username}!`, 'success');
            setTimeout(() => {
                window.location.href = 'Home.html';
            }, 350);
        });
    }

    const registerForm = document.querySelector('.register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = registerForm.querySelector('input[type="text"]').value.trim();
            const email = registerForm.querySelector('input[type="email"]').value.trim();
            const password = registerForm.querySelector('input[type="password"]').value.trim();

            if (!username || !email || !password) {
                showToast('Please fill in all registration fields.', 'error');
                return;
            }
            if (!email.includes('@') || !email.includes('.')) {
                showToast('Please enter a valid email address.', 'error');
                return;
            }
            if (password.length < 4) {
                showToast('Password must be at least 4 characters.', 'error');
                return;
            }

            const result = LMS_DB.register(username, email, password);
            if (!result.ok) {
                showToast(result.error, 'error');
                return;
            }

            showToast(`Account created! Welcome, ${username}!`, 'success');
            setTimeout(() => {
                window.location.href = 'Home.html';
            }, 400);
        });
    }

    // 3. Premium Gate (Modules & Exercise Pages)
    const popup = document.getElementById('premium-popup');
    const okBtn = document.getElementById('premium-ok-btn');
    const cancelPopupBtn = document.getElementById('premium-cancel-btn');

    if (popup) {
        const closePopup = () => popup.classList.add('hidden');

        if (okBtn) {
            okBtn.addEventListener('click', () => {
                window.location.href = 'Profile.html';
            });
        }
        if (cancelPopupBtn) {
            cancelPopupBtn.addEventListener('click', closePopup);
        }
        popup.addEventListener('click', (e) => {
            if (e.target === popup) closePopup();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !popup.classList.contains('hidden')) {
                closePopup();
            }
        });

        const premiumLinks = document.querySelectorAll('.premium-module, .premium-quiz');
        premiumLinks.forEach((button) => {
            button.addEventListener('click', (event) => {
                const user = LMS_DB.getCurrentUser();
                if (!user || !user.isPremium) {
                    event.preventDefault();
                    popup.classList.remove('hidden');
                }
            });
        });
    }

    // Exercise page completion badges
    if (activeUser && activeUser.progress) {
        document.querySelectorAll('[data-progress-key]').forEach((badge) => {
            const key = badge.dataset.progressKey;
            const total = badge.dataset.total;
            const val = activeUser.progress[key];
            if (key === 'quiz4Done') {
                if (val === true) {
                    badge.textContent = 'Completed';
                    badge.classList.remove('hidden');
                }
            } else if (val !== null && val !== undefined) {
                badge.textContent = `Score: ${val}/${total}`;
                badge.classList.remove('hidden');
            }
        });
    }

    // 4. Profile Page
    const profileUsername = document.getElementById('profile-username');
    const statusDiv = document.getElementById('user-status');
    const premiumBtn = document.getElementById('become-premium-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const paymentModal = document.getElementById('payment-modal');
    const paymentForm = document.getElementById('payment-form');
    const cancelPayment = document.getElementById('cancel-payment');

    if (profileUsername && statusDiv && premiumBtn && logoutBtn && activeUser) {
        profileUsername.textContent = activeUser.username;

        const updateStatus = () => {
            const user = LMS_DB.getCurrentUser();
            if (user && user.isPremium) {
                statusDiv.textContent = 'Premium User';
                statusDiv.className = 'user-status premium';
                premiumBtn.style.display = 'none';
            } else {
                statusDiv.textContent = 'Free User';
                statusDiv.className = 'user-status free';
                premiumBtn.style.display = 'inline-flex';
            }
        };

        premiumBtn.addEventListener('click', () => {
            if (paymentModal) paymentModal.style.display = 'flex';
        });

        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to logout?')) {
                LMS_DB.logout();
                window.location.href = 'index.html';
            }
        });

        updateStatus();

        if (paymentModal && paymentForm && cancelPayment) {
            cancelPayment.addEventListener('click', () => {
                paymentModal.style.display = 'none';
            });

            paymentModal.addEventListener('click', (e) => {
                if (e.target === paymentModal) {
                    paymentModal.style.display = 'none';
                }
            });

            // Demo checkout: no credit card details are read or stored
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                LMS_DB.setPremium(true);
                paymentModal.style.display = 'none';
                updateStatus();
                showToast('Demo upgrade successful! You are now a Premium User.', 'success');
            });
        }
    }

    // Profile Quiz Progress Cards & Progress Bar
    const quiz1Txt = document.getElementById('quiz1-txt');
    const quiz2Txt = document.getElementById('quiz2-txt');
    const quiz3Txt = document.getElementById('quiz3-txt');
    const quiz4Txt = document.getElementById('quiz4-txt');

    const progressText = document.getElementById('overall-progress-text');
    const progressFill = document.getElementById('overall-progress-fill');

    if (activeUser && activeUser.progress) {
        const p = activeUser.progress;
        let completedCount = 0;

        if (quiz1Txt && p.quiz1Score !== null && p.quiz1Score !== undefined) {
            quiz1Txt.textContent = `${p.quiz1Score} / 10`;
        }
        if (quiz2Txt && p.quiz2Score !== null && p.quiz2Score !== undefined) {
            quiz2Txt.textContent = `${p.quiz2Score} / 10`;
        }
        if (quiz3Txt && p.quiz3Score !== null && p.quiz3Score !== undefined) {
            quiz3Txt.textContent = `${p.quiz3Score} / 8`;
        }
        if (quiz4Txt && p.quiz4Done === true) {
            quiz4Txt.textContent = 'Completed';
        }

        if (p.quiz1Score !== null && p.quiz1Score !== undefined) completedCount++;
        if (p.quiz2Score !== null && p.quiz2Score !== undefined) completedCount++;
        if (p.quiz3Score !== null && p.quiz3Score !== undefined) completedCount++;
        if (p.quiz4Done === true) completedCount++;

        if (progressText && progressFill) {
            const pct = Math.round((completedCount / 4) * 100);
            progressText.textContent = `${completedCount} / 4 Completed (${pct}%)`;
            progressFill.style.width = `${pct}%`;
        }
    }

    const resetProgressBtn = document.getElementById('reset-progress-btn');
    if (resetProgressBtn && activeUser) {
        resetProgressBtn.addEventListener('click', () => {
            if (!confirm('Reset all quiz and PC Builder progress for your account?')) return;
            LMS_DB.setProgress('quiz1Score', null);
            LMS_DB.setProgress('quiz2Score', null);
            LMS_DB.setProgress('quiz3Score', null);
            LMS_DB.setProgress('quiz4Done', false);
            if (quiz1Txt) quiz1Txt.textContent = 'Incomplete';
            if (quiz2Txt) quiz2Txt.textContent = 'Incomplete';
            if (quiz3Txt) quiz3Txt.textContent = 'Incomplete';
            if (quiz4Txt) quiz4Txt.textContent = 'Incomplete';
            if (progressText) progressText.textContent = '0 / 4 Completed (0%)';
            if (progressFill) progressFill.style.width = '0%';
            showToast('Your exercise progress has been reset.', 'info');
        });
    }

    // 5. Quiz Option UX: One-click anywhere on option card, while keeping text copyable
    document.querySelectorAll('.option-item').forEach((item) => {
        const radio = item.querySelector('input[type="radio"]');
        if (!radio) return;

        item.addEventListener('click', (e) => {
            // If the user is dragging to highlight/copy text, don't hijack the selection
            const selectedText = window.getSelection ? window.getSelection().toString().trim() : '';
            if (selectedText.length > 0) {
                e.preventDefault();
                return;
            }
            if (e.target !== radio) {
                e.preventDefault();
                radio.checked = true;
                radio.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    });

    // 6. Quiz Grading Logic
    function displayResults(score, totalQuestions, results, resultsContainerId) {
        let resultContainer = document.getElementById(resultsContainerId);
        const quizFormId = resultsContainerId.replace('quizResults', 'quizForm');
        const quizForm = document.getElementById(quizFormId);

        if (!resultContainer && quizForm) {
            resultContainer = document.createElement('div');
            resultContainer.id = resultsContainerId;
            quizForm.parentNode.insertBefore(resultContainer, quizForm.nextSibling);
        }
        if (!resultContainer) return;

        const pct = Math.round((score / totalQuestions) * 100);
        resultContainer.classList.add('quiz-results');
        resultContainer.innerHTML = `
            <h2>Quiz Results</h2>
            <p>You scored ${score} out of ${totalQuestions} (${pct}%)</p>
            <ul>${results.join('')}</ul>
            <button id="retakeQuiz_${resultsContainerId}" type="button" class="retake-button">Retake Quiz</button>
        `;

        resultContainer.scrollIntoView({ behavior: 'smooth' });

        document.getElementById(`retakeQuiz_${resultsContainerId}`).addEventListener('click', () => {
            if (quizForm) {
                quizForm.reset();
                quizForm.scrollIntoView({ behavior: 'smooth' });
            }
            resultContainer.innerHTML = '';
            resultContainer.classList.remove('quiz-results');
        });
    }

    function handleMcqQuiz(formId, questions, progressKey, resultsId) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!confirm('Are you sure you want to submit the quiz?')) return;

            let score = 0;
            const results = [];
            questions.forEach((q, index) => {
                const selected = form.elements[q.name]?.value;
                const num = index + 1;
                if (selected) {
                    if (selected === q.correctAnswer) {
                        score++;
                        results.push(`<li class="correct">Question ${num}: Correct!</li>`);
                    } else {
                        results.push(`<li class="incorrect">Question ${num}: Incorrect. Your answer: "${selected}", Correct answer: "${q.correctAnswer}"</li>`);
                    }
                } else {
                    results.push(`<li class="no-answer">Question ${num}: No answer selected.</li>`);
                }
            });

            LMS_DB.setProgress(progressKey, score);
            displayResults(score, questions.length, results, resultsId);
            showToast(`Quiz submitted! Score: ${score}/${questions.length}`, 'success');
        });
    }

    handleMcqQuiz('quizForm1', [
        { name: 'q1_answer', correctAnswer: 'B' },
        { name: 'q2_answer', correctAnswer: 'D' },
        { name: 'q3_answer', correctAnswer: 'A' },
        { name: 'q4_answer', correctAnswer: 'C' },
        { name: 'q5_answer', correctAnswer: 'B' },
        { name: 'q6_answer', correctAnswer: 'C' },
        { name: 'q7_answer', correctAnswer: 'B' },
        { name: 'q8_answer', correctAnswer: 'D' },
        { name: 'q9_answer', correctAnswer: 'D' },
        { name: 'q10_answer', correctAnswer: 'B' }
    ], 'quiz1Score', 'quizResults1');

    handleMcqQuiz('quizForm2', [
        { name: 'q1_2_answer', correctAnswer: 'B' },
        { name: 'q2_2_answer', correctAnswer: 'D' },
        { name: 'q3_2_answer', correctAnswer: 'A' },
        { name: 'q4_2_answer', correctAnswer: 'C' },
        { name: 'q5_2_answer', correctAnswer: 'B' },
        { name: 'q6_2_answer', correctAnswer: 'C' },
        { name: 'q7_2_answer', correctAnswer: 'B' },
        { name: 'q8_2_answer', correctAnswer: 'D' },
        { name: 'q9_2_answer', correctAnswer: 'A' },
        { name: 'q10_2_answer', correctAnswer: 'B' }
    ], 'quiz2Score', 'quizResults2');

    const quizForm3 = document.getElementById('quizForm3');
    if (quizForm3) {
        const questions3 = [
            { name: 'q3_1_answer', correctAnswer: ['POWER SUPPLY UNIT', 'PSU'] },
            { name: 'q3_2_answer', correctAnswer: ['GPU'] },
            { name: 'q3_3_answer', correctAnswer: ['PC CASE'] },
            { name: 'q3_4_answer', correctAnswer: ['COOLING FANS', 'HEATSINKS'] },
            { name: 'q3_5_answer', correctAnswer: ['MOTHERBOARD'] },
            { name: 'q3_6_answer', correctAnswer: ['CENTRAL PROCESSING UNIT', 'PROCESSOR', 'CPU'] },
            { name: 'q3_7_answer', correctAnswer: ['RAM', 'MEMORY'] },
            { name: 'q3_8_answer', correctAnswer: ['STORAGE DRIVE'] }
        ];

        quizForm3.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!confirm('Are you sure you want to submit the quiz?')) return;

            let score3 = 0;
            const results3 = [];

            questions3.forEach((question, index) => {
                const inputElement = quizForm3.elements[question.name];
                const num = index + 1;
                const userAnswer = inputElement ? inputElement.value.trim() : '';

                if (!userAnswer) {
                    results3.push(`<li class="no-answer">Question ${num}: No answer provided.</li>`);
                    return;
                }

                const formattedUser = userAnswer.toLowerCase();
                const accepted = question.correctAnswer.map(ans => ans.toLowerCase());
                const isCorrect = accepted.some(correct =>
                    formattedUser === correct ||
                    (formattedUser.length >= 2 && (formattedUser.includes(correct) || correct.includes(formattedUser)))
                );

                if (isCorrect) {
                    score3++;
                    results3.push(`<li class="correct">Question ${num}: Correct!</li>`);
                } else {
                    results3.push(`<li class="incorrect">Question ${num}: Incorrect. Your answer: "${userAnswer}", Correct answer(s): "${question.correctAnswer.join(' or ')}"</li>`);
                }
            });

            LMS_DB.setProgress('quiz3Score', score3);
            displayResults(score3, questions3.length, results3, 'quizResults3');
            showToast(`Labeling quiz submitted! Score: ${score3}/${questions3.length}`, 'success');
        });
    }
});
