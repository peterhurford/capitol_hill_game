// Scene Management - Handles scene transitions, backgrounds, and game state

class SceneManager {
    constructor(dialogueEngine, stage = null) {
        this.dialogue = dialogueEngine;
        this.stage = stage;
        this.sceneBackground = document.getElementById('scene-background');
        this.locationIndicator = document.getElementById('location-indicator');

        this.currentScene = null;
        this.loadSeq = 0;  // bumped on every scene load so a load from a save cancels the old scene's pending timeouts
        this.currentDay = 1;
        this.gameFlags = {};
        this.transitionDuration = 500; // ms
        this.dayNames = ['Monday', 'Tuesday', 'Wednesday'];
    }

    // Initialize game state
    initGame() {
        // Copy initial flags
        this.gameFlags = { ...STORY.initialFlags };
    }

    // Load a scene by ID
    loadScene(sceneId) {
        const scene = STORY.scenes[sceneId];

        if (!scene) {
            console.error(`Scene not found: ${sceneId}`);
            return;
        }

        // Handle router scenes using the unified routing system
        if (scene.isRouter && scene.routerId) {
            const targetScene = routeScene(scene.routerId, this.gameFlags);
            if (targetScene) {
                this.loadScene(targetScene);
            }
            return;
        }

        this.currentScene = scene;
        this.currentSceneId = sceneId;
        const seq = ++this.loadSeq;

        // Track day progression
        if (scene.day) {
            this.currentDay = scene.day;
        }

        // Auto-save progress
        if (window.game) {
            window.game.saveGame(sceneId);
        }

        // Process conditional dialogue before transitioning
        const processedScene = this.processConditionalDialogue(scene);

        // Transition to new scene
        this.transitionToScene(processedScene, seq);
    }

    // Process conditional dialogue based on game flags
    processConditionalDialogue(scene) {
        if (!scene.dialogue) return scene;

        const processedDialogue = scene.dialogue
            .filter(line => {
                // Filter out lines that only appear under certain conditions
                if (line.conditionalOnly) {
                    const isNegated = line.conditionalOnly.startsWith('!');
                    const flagName = isNegated ? line.conditionalOnly.slice(1) : line.conditionalOnly;
                    const flagValue = this.gameFlags[flagName];
                    return isNegated ? !flagValue : flagValue;
                }
                return true;
            })
            .map(line => {
                // Apply computed text function (takes precedence over conditionalText)
                if (line.textFn) {
                    return { ...line, text: line.textFn(this.gameFlags) };
                }
                // Apply conditional text replacements
                if (line.conditionalText) {
                    for (const [flagName, altText] of Object.entries(line.conditionalText)) {
                        if (this.gameFlags[flagName]) {
                            return { ...line, text: altText };
                        }
                    }
                }
                return line;
            })
            // A textFn that returns null means no line on this path.
            .filter(line => line.text != null);

        return { ...scene, dialogue: processedDialogue };
    }

    // Handle scene transition with fade
    transitionToScene(scene, seq = this.loadSeq) {
        // The room fades and is rebuilt only when the staging changes; otherwise it stays up.
        const restage = this.stage && this.stage.needsRestage(scene);

        // Fade out
        this.sceneBackground.style.opacity = '0';
        if (restage) this.stage.fadeOut();
        this.locationIndicator.classList.remove('visible');
        this.dialogue.hideDialogueBox();

        setTimeout(() => {
            if (seq !== this.loadSeq) return;
            // Update background
            this.sceneBackground.className = scene.background || '';

            // Update location with day tracker
            if (scene.location) {
                if (scene.isEnding) {
                    this.locationIndicator.textContent = scene.location;
                } else {
                    const dayName = this.dayNames[this.currentDay - 1] || 'Day ' + this.currentDay;
                    this.locationIndicator.textContent = dayName + ' — ' + scene.location;
                }
            }

            // Fade in
            this.sceneBackground.style.opacity = '1';

            // A room with an opening beat (the Titan 4 news breaking) holds the dialogue for it.
            let hold = 0;
            if (restage) hold = this.stage.setScene(scene, this.gameFlags);
            else if (this.stage) this.stage.syncCast(scene);

            setTimeout(() => {
                if (seq === this.loadSeq) this.locationIndicator.classList.add('visible');
            }, 300);

            setTimeout(() => {
                if (seq !== this.loadSeq) return;

                // Start dialogue
                if (scene.dialogue && scene.dialogue.length > 0) {
                    this.dialogue.startDialogue(scene.dialogue, () => {
                        this.onDialogueComplete(scene);
                    });
                }
            }, 300 + hold);
        }, this.transitionDuration);
    }

    // Called when dialogue for a scene is complete
    onDialogueComplete(scene) {
        // Apply any flags set by this scene
        if (scene.setFlags) {
            Object.assign(this.gameFlags, scene.setFlags);
        }

        // Check for choices (filter by conditionalOnly flags)
        const availableChoices = scene.choices ? scene.choices.filter(choice => {
            if (choice.conditionalOnly) {
                const isNegated = choice.conditionalOnly.startsWith('!');
                const flagName = isNegated ? choice.conditionalOnly.slice(1) : choice.conditionalOnly;
                const flagValue = this.gameFlags[flagName];
                return isNegated ? !flagValue : flagValue;
            }
            return true;
        }) : [];
        if (availableChoices.length > 0) {
            this.dialogue.showChoices(availableChoices, (choice) => {
                this.handleChoice(choice);
            });
        } else if (scene.nextScene) {
            // Auto-advance to next scene after a brief pause
            const seq = this.loadSeq;
            setTimeout(() => {
                if (seq === this.loadSeq) this.loadScene(scene.nextScene);
            }, 500);
        } else if (scene.isEnding) {
            // Show ending
            this.showEndingScreen(scene.endingType);
        }
    }

    // Handle player choice
    handleChoice(choice) {
        // Apply flags from choice
        if (choice.setFlags) {
            Object.assign(this.gameFlags, choice.setFlags);
        }

        // Load next dialogue or scene
        if (choice.nextDialogue) {
            this.loadScene(choice.nextDialogue);
        } else if (choice.nextScene) {
            this.loadScene(choice.nextScene);
        }
    }

    // Note: Routing logic has been moved to ROUTING_RULES in story.js
    // and is handled by the unified routeScene() function

    // Show ending screen
    showEndingScreen(endingType) {
        localStorage.removeItem('capitol_save');
        const seq = this.loadSeq;
        setTimeout(() => {
            if (seq !== this.loadSeq) return;
            this.dialogue.hideDialogueBox();
            this.locationIndicator.textContent = endingType;
            this.locationIndicator.classList.add('visible');

            // Add restart option
            setTimeout(() => {
                if (seq !== this.loadSeq) return;
                const restartBtn = document.createElement('button');
                restartBtn.className = 'choice-btn visible selected';
                restartBtn.textContent = 'Play Again';
                restartBtn.style.marginTop = '50px';
                restartBtn.addEventListener('click', () => {
                    window.game.showMainMenu();
                });

                const container = document.getElementById('choice-container');
                container.innerHTML = '';
                container.appendChild(restartBtn);
                container.classList.add('visible');
            }, 2000);
        }, 1000);
    }

    // Get current flags (for debugging)
    getFlags() {
        return { ...this.gameFlags };
    }

    // Set a flag manually
    setFlag(key, value) {
        this.gameFlags[key] = value;
    }
}
