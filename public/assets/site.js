(() => {
  const setVisible = (element, visible) => {
    if (!element) return;
    element.classList.toggle('is-visible', visible);
  };

  // Keep the story menu usable by mouse, keyboard, and touch.
  const storyMenus = Array.from(document.querySelectorAll('.nav-item.has-dropdown'));
  const closeMenus = (except = null) => {
    storyMenus.forEach((menu) => {
      if (menu === except) return;
      menu.classList.remove('is-open');
      menu.querySelector('.nav-toggle')?.setAttribute('aria-expanded', 'false');
    });
  };
  storyMenus.forEach((menu) => {
    const toggle = menu.querySelector('.nav-toggle');
    toggle?.addEventListener('click', () => {
      const open = !menu.classList.contains('is-open');
      closeMenus(menu);
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('.dropdown-menu a').forEach((link) => {
      link.addEventListener('click', () => closeMenus());
    });
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-item.has-dropdown')) closeMenus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openMenu = document.querySelector('.nav-item.has-dropdown.is-open');
    closeMenus();
    openMenu?.querySelector('.nav-toggle')?.focus();
  });

  // Branching stories: show the selected narrative branch, then the common
  // continuation and the next unlocked decision.
  document.querySelectorAll('.eq-btn[data-choice-id], .cw-btn[data-choice-id]').forEach((button) => {
    button.addEventListener('click', () => {
      const choiceId = button.dataset.choiceId;
      const branch = button.dataset.branch;
      const group = button.closest('.eq-choice, .cw-choice');
      const story = button.closest('.eq-story, .cw-story');
      if (!group || !story) return;
      group.querySelectorAll('button[data-branch]').forEach((item) => {
        item.setAttribute('aria-pressed', String(item === button));
      });
      story.querySelectorAll(`.story-branch[data-choice-id="${choiceId}"]`).forEach((item) => {
        setVisible(item, item.dataset.branch === branch);
      });
      story.querySelectorAll(`.story-continuation[data-after-choice="${choiceId}"]`).forEach((item) => setVisible(item, true));
      story.querySelectorAll(`[data-requires="${choiceId}"]`).forEach((item) => item.classList.add('is-unlocked'));
    });
  });

  document.querySelectorAll('#resetStoryChoices').forEach((button) => {
    button.addEventListener('click', () => {
      const story = button.closest('.eq-story, .cw-story');
      if (!story) return;
      story.querySelectorAll('.story-branch, .story-continuation').forEach((item) => setVisible(item, false));
      story.querySelectorAll('.eq-choice-locked, .cw-choice-locked').forEach((item) => item.classList.remove('is-unlocked'));
      story.querySelectorAll('.eq-btn[data-branch], .cw-btn[data-branch]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
      const note = story.querySelector('.story-reset-note');
      if (note) note.remove();
      button.insertAdjacentHTML('afterend', '<p class="story-reset-note" role="status">Choices reset. Start again at the first decision.</p>');
    });
  });

  // Quiz buttons already carry the answer key in the WordPress export.
  document.querySelectorAll('.io-memory').forEach((quiz) => {
    const options = Array.from(quiz.querySelectorAll('button.io-choice'));
    if (!options.length) return;
    const list = quiz.querySelector('.io-choice-list');
    const isMulti = Boolean(list && list.classList.contains('io-multi'));
    let feedback = quiz.querySelector('.io-feedback');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.className = 'choice-feedback';
      feedback.setAttribute('role', 'status');
      (quiz.querySelector('.io-choice-list') || quiz).after(feedback);
    }
    const continuationId = `continue-${quiz.dataset.quiz || quiz.id?.replace('quiz-', '') || ''}`;
    const continuation = document.getElementById(continuationId);

    const grade = () => {
      const selected = options.filter((option) => option.getAttribute('aria-pressed') === 'true');
      const correct = options.filter((option) => option.dataset.correct === 'true');
      const allCorrect = selected.length === correct.length && selected.every((option) => option.dataset.correct === 'true');
      options.forEach((option) => {
        option.classList.toggle('is-correct', option.dataset.correct === 'true' && option.getAttribute('aria-pressed') === 'true');
        option.classList.toggle('is-wrong', option.getAttribute('aria-pressed') === 'true' && option.dataset.correct !== 'true');
      });
      feedback.classList.toggle('is-correct', allCorrect);
      feedback.classList.toggle('is-wrong', !allCorrect);
      feedback.textContent = allCorrect ? 'Correct. Continue reading.' : 'Not quite. Try again.';
      if (allCorrect) setVisible(continuation, true);
      return allCorrect;
    };

    options.forEach((option) => {
      option.setAttribute('aria-pressed', 'false');
      option.addEventListener('click', () => {
        if (isMulti) {
          option.setAttribute('aria-pressed', String(option.getAttribute('aria-pressed') !== 'true'));
          option.classList.toggle('is-selected', option.getAttribute('aria-pressed') === 'true');
          return;
        }
        options.forEach((item) => item.setAttribute('aria-pressed', String(item === option)));
        grade();
      });
    });

    const submit = quiz.querySelector('.io-submit');
    if (submit) {
      submit.addEventListener('click', () => {
        grade();
      });
    }
  });

  // Small reading-progress indicator on the long-form stories.
  const progress = document.getElementById('progressBar');
  if (progress) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }
})();
