var currentFontSize = 16;
        var memoryStore = {};
        var toastTimer = null;
        var tempUploadedCover = '';
        var activeEditingNovelId = null;
        var activeEditingChapterId = null;
        var activeChapterListNovelId = null;
        var activeTranslationAbortController = null;
        var chapterListSortAscending = false;
        var pendingConfirmCallback = null;
        var wordPresetStep = { profile: 15, modal: 15 };
        var lastGeneratedFileObj = null;
        var lastGeneratedBlobUrl = null;
        var mobileDownloadBarTimer = null;
        var cachedLibraryNovels = null;
        var lastExtractedNovelUrl = '';
        var readerSepiaEnabled = false;
        var isExtractedVaultExpanded = true;
        var cachedExtractedVault = null;

        var noteUndoStack = [];
        var noteRedoStack = [];
        var lastRecordedNoteValue = '';

        // ================= ADVANCED MULTI-PROFILE & 500-TERM AUTO-ARCHIVE NOTE SYSTEM =================
        var NOTE_AUTO_ARCHIVE_LIMIT = 500;
        var isArchivedVaultViewerOpen = false;
        var activeNoteProfileId = 'global';
        var noteProfilesStore = {
            global: {
                id: 'global',
                name: '🌐 အားလုံးဆိုင်ရာ (Global Xianxia Glossary)',
                notes: '',
                archivedNotes: '',
                tonePreset: ''
            }
        };
        var currentNoteCategoryFilter = 'ALL';
        var currentNoteEditorViewMode = 'text';

        var defaultXianxiaGlossary = [
            '[ကျင့်စဉ်] Body Tempering Realm = ခန္ဓာကိုယ်သန့်စင်ခြင်းအဆင့်',
            '[ကျင့်စဉ်] Qi Refining / Qi Condensation = ချီစွမ်းအင်သန့်စင်ခြင်းအဆင့်',
            '[ကျင့်စဉ်] Foundation Establishment = အခြေခံအုတ်မြစ်တည်ဆောက်ခြင်းအဆင့်',
            '[ကျင့်စဉ်] Core Formation / Golden Core = ရွှေအမြုတေအဆင့်',
            '[ကျင့်စဉ်] Nascent Soul = မူလဝိညာဉ်အဆင့်',
            '[ကျင့်စဉ်] Martial Artist = သိုင်းပညာရှင်အဆင့်',
            '[ကျင့်စဉ်] Quasi-Martial Artist = တစ်ပိုင်းသိုင်းပညာရှင်အဆင့်',
            '[ကျင့်စဉ်] Martial Master = သိုင်းဆရာသခင်အဆင့်',
            '[ကျင့်စဉ်] Martial Grandmaster = မဟာသိုင်းဆရာသခင်အဆင့်',
            '[ကျင့်စဉ်] Martial King = သိုင်းဘုရင်အဆင့်',
            '[ကျင့်စဉ်] Martial Emperor = သိုင်းဧကရာဇ်အဆင့်',
            '[ကျင့်စဉ်] Dantian = ဒန်ထျန် (ချီစွမ်းအင်ဗဟိုချက်)'
        ].join('\n');

        var defaultSampleNovels = [
            {
                id: 'nov_1',
                title: 'အလင်းမှ ပျောက်ဆုံးသူ',
                cover: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80',
                updatedAt: Date.now() - 12000,
                chapters: [
                    { id: 'ch_101', label: 'Vol. 91 Ch. 1363-1365', content: 'ကောင်းကင်ယံတစ်ခွင်လုံး မည်းမှောင်နေပြီး လေထုထဲတွင် သွေးညှီနံ့များ ဖုံးလွှမ်းနေလေသည်။ စုလန်သည် လက်ထဲမှ ဓားရှည်ကို တင်းတင်းဆုပ်ကိုင်ရင်း ရှေ့မှ ရန်သူကို အေးစက်စွာ စိုက်ကြည့်လိုက်သည်။\n\n(ဤအခန်းကို Edit နှိပ်၍ စိတ်ကြိုက်ပြင်ဆင်သိမ်းဆည်းနိုင်ပါသည်၊ အောက်ခြေရှိ ရှေ့အခန်း / နောက်အခန်း ခလုတ်များဖြင့်လည်း တိုက်ရိုက်ကူးပြောင်းဖတ်ရှုနိုင်ပါသည်)', timestamp: Date.now() - 12000 },
                    { id: 'ch_102', label: 'Vol. 91 Ch. 1360-1362', content: 'အလင်းမှ ပျောက်ဆုံးသူ (Vol. 91 Ch. 1360-1362) ဘာသာပြန်စာသား...', timestamp: Date.now() - 120000 },
                    { id: 'ch_103', label: 'Vol. 91 Ch. 1357-1359', content: 'အလင်းမှ ပျောက်ဆုံးသူ (Vol. 91 Ch. 1357-1359) ဘာသာပြန်စာသား...', timestamp: Date.now() - 240000 }
                ]
            },
            {
                id: 'nov_2',
                title: 'တစ်ယွမ်မှအစပြု၍ ကမ္ဘာ့အချမ်းသာဆုံးဆီသို့',
                cover: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&auto=format&fit=crop&q=80',
                updatedAt: Date.now() - 1620000,
                chapters: [
                    { id: 'ch_201', label: 'Vol. 15 Ch. 150', content: 'တစ်ယွမ်မှအစပြု၍ ကမ္ဘာ့အချမ်းသာဆုံးဆီသို့ - အခန်း (၁၅၀) ဘာသာပြန်စာသား...', timestamp: Date.now() - 1620000 }
                ]
            }
        ];

        function safeGetItem(key, defaultVal) {
            if (defaultVal === undefined) defaultVal = '';
            try {
                var val = window.localStorage.getItem(key);
                return val !== null ? val : (memoryStore[key] || defaultVal);
            } catch (e) {
                return memoryStore[key] || defaultVal;
            }
        }

        function safeSetItem(key, val) {
            memoryStore[key] = val;
            try {
                window.localStorage.setItem(key, val);
            } catch (e) {}
        }

        function safeRemoveItem(key) {
            delete memoryStore[key];
            try {
                window.localStorage.removeItem(key);
            } catch (e) {}
        }

        // ================= UNLIMITED STORAGE ENGINE (INDEXEDDB + LOCALSTORAGE SYNC) =================
        var idbPromise = null;
        function openNovelFlowIndexedDB() {
            if (idbPromise) return idbPromise;
            idbPromise = new Promise(function(resolve) {
                if (!window.indexedDB) { resolve(null); return; }
                try {
                    var req = window.indexedDB.open('NovelFlowStudioDB', 1);
                    req.onupgradeneeded = function(e) {
                        var db = e.target.result;
                        if (!db.objectStoreNames.contains('kvStore')) {
                            db.createObjectStore('kvStore');
                        }
                    };
                    req.onsuccess = function(e) { resolve(e.target.result); };
                    req.onerror = function() { resolve(null); };
                } catch (err) {
                    resolve(null);
                }
            });
            return idbPromise;
        }

        function idbSaveKey(key, val) {
            openNovelFlowIndexedDB().then(function(db) {
                if (!db) return;
                try {
                    var tx = db.transaction('kvStore', 'readwrite');
                    tx.objectStore('kvStore').put(val, key);
                } catch (e) {}
            });
        }

        function idbLoadKey(key, callback) {
            openNovelFlowIndexedDB().then(function(db) {
                if (!db) { callback(null); return; }
                try {
                    var tx = db.transaction('kvStore', 'readonly');
                    var req = tx.objectStore('kvStore').get(key);
                    req.onsuccess = function() { callback(req.result !== undefined ? req.result : null); };
                    req.onerror = function() { callback(null); };
                } catch (e) {
                    callback(null);
                }
            });
        }

        // ================= ADVANCED NOTE PARSER & 500-TERM AUTO-ARCHIVE ENGINE =================
        function parseNoteLineStructured(rawLine, index) {
            var line = String(rawLine || '').trim();
            if (!line || /^```/.test(line)) return null;
            // Strip leading markdown bullets, numbering, or bold markers
            line = line.replace(/^[-*•]+\s*/, '').replace(/^\d+[.)]\s*/, '').replace(/\*\*/g, '').trim();
            if (!line) return null;

            var category = 'အခြား';
            var rest = line;
            var catMatch = line.match(/^\[([^\]]+)\]\s*(.*)$/);
            if (catMatch) {
                category = catMatch[1].trim();
                rest = catMatch[2].trim();
            }
            var sepIdx = rest.indexOf('=');
            var sepLen = 1;
            if (sepIdx === -1) {
                var altMatch = rest.match(/\s*(?:→|=>|—|–|:|\s-\s)\s*/);
                if (altMatch && altMatch.index > 0) {
                    sepIdx = altMatch.index;
                    sepLen = altMatch[0].length;
                }
            }
            var source = (sepIdx !== -1 ? rest.slice(0, sepIdx) : rest).replace(/^["'`]+|["'`]+$/g, '').trim();
            var target = (sepIdx !== -1 ? rest.slice(sepIdx + sepLen) : '').replace(/^["'`]+|["'`]+$/g, '').trim();
            var cleanRaw = (catMatch ? ('[' + category + '] ') : '') + (target ? (source + ' = ' + target) : source);
            return {
                lineIndex: index,
                category: category,
                source: source,
                target: target,
                raw: cleanRaw
            };
        }

        function parseAllNoteEntries(notesText) {
            var lines = String(notesText || '').split(/\n+/);
            var entries = [];
            for (var i = 0; i < lines.length; i++) {
                var parsed = parseNoteLineStructured(lines[i], i);
                if (parsed && parsed.source) entries.push(parsed);
            }
            return entries;
        }

        function normalizeGlossaryLookupKey(str) {
            return String(str || '')
                .toLowerCase()
                .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()'"“”‘’]/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function mergeUniqueNoteTextBlocks(existingBlock, newBlock) {
            var seen = {};
            var resultLines = [];
            var combined = (String(existingBlock || '') + '\n' + String(newBlock || '')).split(/\n+/);
            for (var i = 0; i < combined.length; i++) {
                var parsed = parseNoteLineStructured(combined[i], i);
                if (!parsed || !parsed.source) continue;
                var key = normalizeGlossaryLookupKey(parsed.source);
                if (key && !seen[key]) {
                    seen[key] = true;
                    resultLines.push(parsed.raw);
                }
            }
            return resultLines.join('\n');
        }

        function getProfileCombinedText(prof) {
            if (!prof) return '';
            var a = String(prof.notes || '').trim();
            var b = String(prof.archivedNotes || '').trim();
            if (a && b) return b + '\n' + a;
            return a || b;
        }

        function loadNoteProfilesStore() {
            var raw = safeGetItem('nf_note_profiles_v2', '');
            var legacyNotes = safeGetItem('nf_user_notes', defaultXianxiaGlossary);
            if (raw) {
                try {
                    var parsed = JSON.parse(raw);
                    if (parsed && parsed.global) {
                        noteProfilesStore = parsed;
                    }
                } catch (e) {}
            }
            if (!noteProfilesStore.global) {
                noteProfilesStore.global = {
                    id: 'global',
                    name: '🌐 အားလုံးဆိုင်ရာ (Global Xianxia Glossary)',
                    notes: legacyNotes,
                    archivedNotes: '',
                    tonePreset: ''
                };
            } else {
                if (noteProfilesStore.global.archivedNotes === undefined) noteProfilesStore.global.archivedNotes = '';
                if (!noteProfilesStore.global.notes && !noteProfilesStore.global.archivedNotes && legacyNotes) {
                    noteProfilesStore.global.notes = legacyNotes;
                }
            }
            Object.keys(noteProfilesStore).forEach(function(k) {
                if (noteProfilesStore[k] && noteProfilesStore[k].archivedNotes === undefined) {
                    noteProfilesStore[k].archivedNotes = '';
                }
            });
            var savedActiveId = safeGetItem('nf_active_note_profile_id', 'global');
            activeNoteProfileId = noteProfilesStore[savedActiveId] ? savedActiveId : 'global';
        }

        function persistNoteProfilesStore() {
            safeSetItem('nf_note_profiles_v2', JSON.stringify(noteProfilesStore));
            safeSetItem('nf_active_note_profile_id', activeNoteProfileId);
            safeSetItem('nf_user_notes', noteProfilesStore.global ? noteProfilesStore.global.notes : '');
            idbSaveKey('nf_note_profiles_v2', noteProfilesStore);
            idbSaveKey('nf_user_notes', noteProfilesStore.global ? noteProfilesStore.global.notes : '');
            window.syncNoteProfileDropdowns();
            window.updateNoteStatsAndCards();
            window.renderIgnoreListUI();
            window.renderCustomRootRulesUI();
        }

        window.checkAndAutoArchive500 = function(silentMode) {
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            if (!prof) return false;
            var area = document.getElementById('userNotesInput');
            var currentText = area ? area.value : (prof.notes || '');
            var entries = parseAllNoteEntries(currentText);

            if (entries.length >= NOTE_AUTO_ARCHIVE_LIMIT) {
                var archiveBatch = entries.slice(0, NOTE_AUTO_ARCHIVE_LIMIT).map(function(e) { return e.raw; }).join('\n');
                var remainingBatch = entries.slice(NOTE_AUTO_ARCHIVE_LIMIT).map(function(e) { return e.raw; }).join('\n');

                prof.archivedNotes = mergeUniqueNoteTextBlocks(prof.archivedNotes || '', archiveBatch);
                prof.notes = remainingBatch;

                if (area) area.value = remainingBatch;
                lastRecordedNoteValue = remainingBatch;
                noteUndoStack = [];
                noteRedoStack = [];
                updateNoteUndoRedoButtons();

                persistNoteProfilesStore();
                syncSqlDump();

                if (!silentMode) {
                    window.showToast('🎉 ဝေါဟာရ (၅၀၀) ပြည့်သွားသဖြင့် အလိုအလျောက် သီးသန့်သိမ်းဆည်းပြီး Note စာရင်းထဲမှ ရှင်းလင်းပေးပြီးပါပြီ (AI ဘာသာပြန်ရာတွင် ဆက်လက်အလုပ်လုပ်နေပါမည်)');
                }
                return true;
            }

            window.updateNoteStatsAndCards();
            return false;
        };

        window.manualArchiveCurrentNotesNow = function() {
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            if (!prof) return;
            var area = document.getElementById('userNotesInput');
            var currentText = (area ? area.value : (prof.notes || '')).trim();
            var entries = parseAllNoteEntries(currentText);
            if (entries.length === 0) {
                window.showToast('သိမ်းဆည်းရန် လက်ရှိ Note ထဲတွင် ဝေါဟာရ မရှိသေးပါ');
                return;
            }
            prof.archivedNotes = mergeUniqueNoteTextBlocks(prof.archivedNotes || '', currentText);
            prof.notes = '';
            if (area) area.value = '';
            lastRecordedNoteValue = '';
            noteUndoStack = [];
            noteRedoStack = [];
            updateNoteUndoRedoButtons();
            persistNoteProfilesStore();
            syncSqlDump();
            window.showToast('ဝေါဟာရ (' + entries.length + ') ခုကို သိမ်းဆည်းပြီး Note အကွက်ကို ရှင်းလင်းပြီးပါပြီ (AI ဘာသာပြန်နှင့် ဝေါဟာရရှာရာတွင် ဆက်လက်အလုပ်လုပ်နေပါမည်)');
        };

        window.toggleArchivedGlossaryViewer = function() {
            var box = document.getElementById('archivedGlossaryVaultBox');
            var btn = document.getElementById('toggleArchiveViewerBtn');
            if (!box) return;
            isArchivedVaultViewerOpen = !isArchivedVaultViewerOpen;
            if (isArchivedVaultViewerOpen) {
                box.classList.remove('hidden');
                box.classList.add('flex');
                if (btn) btn.textContent = '▴ စာရင်းပိတ်ရန်';
                window.updateNoteStatsAndCards();
            } else {
                box.classList.add('hidden');
                box.classList.remove('flex');
                if (btn) btn.textContent = '👁 သိမ်းပြီးသားကြည့်ရန်';
            }
        };

        window.exportArchivedGlossaryTxt = function() {
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var archived = (prof && prof.archivedNotes) ? prof.archivedNotes : '';
            if (!archived.trim()) {
                window.showToast('သိမ်းဆည်းပြီးသား (Archive) ဝေါဟာရ မရှိသေးပါ');
                return;
            }
            var blob = new Blob([archived], { type: 'text/plain;charset=utf-8;' });
            triggerMobileSafeDownload(blob, 'NovelFlow_Archived_Glossary_' + (prof.id || 'global') + '.txt', 'text/plain');
            window.showToast('သိမ်းဆည်းပြီးသား ဝေါဟာရများကို .TXT ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        window.clearActiveProfileArchive = function() {
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var count = parseAllNoteEntries(prof ? prof.archivedNotes : '').length;
            if (count === 0) {
                window.showToast('ဖျက်စရာ သိမ်းပြီးသား ဝေါဟာရ မရှိသေးပါ');
                return;
            }
            window.askConfirmModal('သိမ်းဆည်းထားသော ဝေါဟာရ (' + count + ') ခုလုံးကို အပြီးတိုင် ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                prof.archivedNotes = '';
                persistNoteProfilesStore();
                syncSqlDump();
                window.showToast('သိမ်းဆည်းထားသော ဝေါဟာရများကို ဖျက်လိုက်ပါပြီ');
            });
        };

        // ================= USER CUSTOM ROOT-WORD RULES ENGINE (e.g. wu = သိုင်း) =================
        var cachedCustomRootRules = null;

        function getCustomRootRules() {
            if (cachedCustomRootRules) return cachedCustomRootRules;
            var raw = safeGetItem('nf_custom_root_rules_v1', '[]');
            try {
                var arr = JSON.parse(raw);
                cachedCustomRootRules = Array.isArray(arr) ? arr : [];
            } catch (e) {
                cachedCustomRootRules = [];
            }
            return cachedCustomRootRules;
        }

        function persistCustomRootRules(rules) {
            cachedCustomRootRules = Array.isArray(rules) ? rules : [];
            safeSetItem('nf_custom_root_rules_v1', JSON.stringify(cachedCustomRootRules));
            idbSaveKey('nf_custom_root_rules_v1', cachedCustomRootRules);
            window.renderCustomRootRulesUI();
        }

        window.openCustomRootRulesSection = function() {
            window.openAdvancedNotesModal();
            setTimeout(function() {
                var inp = document.getElementById('customRootSourceInput');
                if (inp) inp.focus();
            }, 80);
        };

        window.addCustomRootRule = function() {
            var srcEl = document.getElementById('customRootSourceInput');
            var tgtEl = document.getElementById('customRootTargetInput');
            var src = srcEl ? srcEl.value.trim() : '';
            var tgt = tgtEl ? tgtEl.value.trim() : '';
            if (!src || !tgt) {
                window.showToast('ပါဝင်မည့်စာလုံး (ဥပမာ wu) နှင့် မြန်မာပြန် (ဥပမာ သိုင်း) နှစ်ခုလုံး ထည့်သွင်းပါ');
                return;
            }
            var rules = getCustomRootRules().slice();
            var normKey = normalizeGlossaryLookupKey(src);
            var existingIdx = rules.findIndex(function(r) { return normalizeGlossaryLookupKey(r.source) === normKey; });
            var ruleObj = { source: src, target: tgt };
            if (existingIdx !== -1) rules[existingIdx] = ruleObj;
            else rules.push(ruleObj);

            persistCustomRootRules(rules);
            if (srcEl) srcEl.value = '';
            if (tgtEl) tgtEl.value = '';
            if (srcEl) srcEl.focus();
            window.showToast('"' + src + '" ပါဝင်သော စာသားမှန်သမျှကို "' + tgt + '" ဖြင့် ဘာသာပြန်ရန် သတ်မှတ်ပြီးပါပြီ');
        };

        window.deleteCustomRootRule = function(idx) {
            var rules = getCustomRootRules().slice();
            rules.splice(idx, 1);
            persistCustomRootRules(rules);
            window.showToast('Root-Word စည်းမျဉ်းကို ဖျက်လိုက်ပါပြီ');
        };

        window.clearAllCustomRootRules = function() {
            var rules = getCustomRootRules();
            if (rules.length === 0) {
                window.showToast('ဖျက်စရာ Root-Word စည်းမျဉ်း မရှိသေးပါ');
                return;
            }
            window.askConfirmModal('သတ်မှတ်ထားသော Root-Word စည်းမျဉ်း (' + rules.length + ') ခုလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                persistCustomRootRules([]);
                window.showToast('Root-Word စည်းမျဉ်းအားလုံးကို ရှင်းလင်းလိုက်ပါပြီ');
            });
        };

        window.renderCustomRootRulesUI = function() {
            var rules = getCustomRootRules();
            var countBadge = document.getElementById('customRootRulesCountBadge');
            var homeBtn = document.getElementById('homeRootRulesBadgeBtn');
            var container = document.getElementById('customRootRulesListContainer');
            if (countBadge) countBadge.textContent = rules.length + ' ခု';
            if (homeBtn) homeBtn.textContent = '⚡ Root-Word စည်းမျဉ်း (' + rules.length + ')';
            if (!container) return;

            if (rules.length === 0) {
                container.innerHTML = '<span class="text-[11px] text-slate-400">စည်းမျဉ်း မသတ်မှတ်ရသေးပါ (ဥပမာ: wu ➔ သိုင်း၊ qi ➔ ချီ)</span>';
                return;
            }
            container.innerHTML = rules.map(function(r, idx) {
                return '<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-400/40 text-xs">' +
                    '<b class="text-amber-300 font-mono">' + escapeHtml(r.source) + '</b>' +
                    '<span class="text-slate-400">➔</span>' +
                    '<b class="text-emerald-300 font-novel">' + escapeHtml(r.target) + '</b>' +
                    '<button type="button" onclick="window.deleteCustomRootRule(' + idx + ')" style="background:transparent;border:none;color:#fda4af;" class="font-bold ml-0.5 px-0.5" title="ဖျက်မည်">×</button>' +
                '</span>';
            }).join('');
        };

        function buildCustomRootRulesPromptBlock() {
            var rules = getCustomRootRules();
            if (!rules || rules.length === 0) return '';
            var lines = rules.map(function(r) {
                return '- ANY word, compound term, name, sect, technique, or realm containing "' + r.source + '" (case-insensitive) MUST be translated using "' + r.target + '".';
            });
            return '=== USER CUSTOM ROOT-WORD RULES (ABSOLUTE HIGHEST PRIORITY — NEVER VIOLATE) ===\n' + lines.join('\n');
        }

        function getCombinedGlossaryForAI() {
            var globalProf = noteProfilesStore.global || { notes: '', archivedNotes: '', tonePreset: '' };
            var activeProf = noteProfilesStore[activeNoteProfileId] || globalProf;
            var chunks = [];

            var rootBlock = buildCustomRootRulesPromptBlock();
            if (rootBlock) {
                chunks.push(rootBlock);
            }

            var tone = activeProf.tonePreset || globalProf.tonePreset || '';
            if (tone) {
                chunks.push('Narrative & Pronoun Style Rule:\n' + tone);
            }

            if (activeNoteProfileId !== 'global') {
                var activeCombined = getProfileCombinedText(activeProf);
                if (activeCombined) {
                    chunks.push('Active Novel Specific Glossary (' + activeProf.name + ' - Highest Priority):\n' + activeCombined);
                }
            }

            var globalCombined = getProfileCombinedText(globalProf);
            if (globalCombined) {
                chunks.push('General Xianxia Glossary:\n' + globalCombined);
            }

            return chunks.join('\n\n');
        }

        window.syncNoteProfileDropdowns = function() {
            var ids = Object.keys(noteProfilesStore);
            var selects = ['noteProfileSelect', 'homeActiveNoteProfileSelect'];
            selects.forEach(function(selId) {
                var sel = document.getElementById(selId);
                if (!sel) return;
                sel.innerHTML = '';
                ids.forEach(function(id) {
                    var prof = noteProfilesStore[id];
                    var activeCount = parseAllNoteEntries(prof.notes).length;
                    var archivedCount = parseAllNoteEntries(prof.archivedNotes).length;
                    var opt = document.createElement('option');
                    opt.value = id;
                    opt.textContent = prof.name + ' (' + activeCount + '/500' + (archivedCount > 0 ? (' + ' + archivedCount) : '') + ')';
                    sel.appendChild(opt);
                });
                sel.value = activeNoteProfileId;
            });

            var delBtn = document.getElementById('deleteNoteProfileBtn');
            if (delBtn) {
                if (activeNoteProfileId !== 'global') delBtn.classList.remove('hidden');
                else delBtn.classList.add('hidden');
            }
        };

        window.switchActiveNoteProfile = function(profileId) {
            var area = document.getElementById('userNotesInput');
            if (area && noteProfilesStore[activeNoteProfileId]) {
                noteProfilesStore[activeNoteProfileId].notes = area.value;
            }
            if (!noteProfilesStore[profileId]) profileId = 'global';
            activeNoteProfileId = profileId;
            var prof = noteProfilesStore[activeNoteProfileId];

            if (area) area.value = prof.notes || '';
            lastRecordedNoteValue = prof.notes || '';
            noteUndoStack = [];
            noteRedoStack = [];
            updateNoteUndoRedoButtons();

            var toneSel = document.getElementById('noteTonePresetSelect');
            if (toneSel) toneSel.value = prof.tonePreset || '';

            persistNoteProfilesStore();
            window.showToast('Note အတွဲ "' + prof.name + '" သို့ ပြောင်းလဲပြီးပါပြီ');
        };

        window.toggleNewNoteProfileBox = function() {
            var box = document.getElementById('newNoteProfileBox');
            if (!box) return;
            if (box.classList.contains('hidden')) {
                box.classList.remove('hidden');
                box.classList.add('flex');
                document.getElementById('newNoteProfileNameInput').focus();
            } else {
                box.classList.add('hidden');
                box.classList.remove('flex');
            }
        };

        window.createNewNoteProfile = function() {
            var input = document.getElementById('newNoteProfileNameInput');
            var title = (input ? input.value : '').trim();
            if (!title) {
                window.showToast('ဝတ္ထု Note အတွဲ အမည်ကို ထည့်သွင်းပေးပါ');
                return;
            }
            var area = document.getElementById('userNotesInput');
            if (area && noteProfilesStore[activeNoteProfileId]) {
                noteProfilesStore[activeNoteProfileId].notes = area.value;
            }
            var newId = 'np_' + Date.now();
            noteProfilesStore[newId] = {
                id: newId,
                name: '📖 ' + title,
                notes: '',
                archivedNotes: '',
                tonePreset: ''
            };
            input.value = '';
            window.toggleNewNoteProfileBox();
            activeNoteProfileId = newId;
            if (area) area.value = '';
            lastRecordedNoteValue = '';
            var toneSel = document.getElementById('noteTonePresetSelect');
            if (toneSel) toneSel.value = '';
            persistNoteProfilesStore();
            window.showToast('"' + title + '" အတွက် သီးသန့် Note အတွဲ ဖန်တီးပြီးပါပြီ');
        };

        window.deleteActiveNoteProfile = function() {
            if (activeNoteProfileId === 'global') return;
            var prof = noteProfilesStore[activeNoteProfileId];
            window.askConfirmModal('"' + (prof ? prof.name : '') + '" Note အတွဲကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                delete noteProfilesStore[activeNoteProfileId];
                activeNoteProfileId = 'global';
                var area = document.getElementById('userNotesInput');
                if (area) area.value = noteProfilesStore.global.notes || '';
                lastRecordedNoteValue = noteProfilesStore.global.notes || '';
                persistNoteProfilesStore();
                window.showToast('ရွေးချယ်ထားသော Note အတွဲကို ဖျက်လိုက်ပါပြီ');
            });
        };

        window.saveNoteTonePreset = function(toneVal) {
            if (!noteProfilesStore[activeNoteProfileId]) return;
            noteProfilesStore[activeNoteProfileId].tonePreset = toneVal;
            persistNoteProfilesStore();
            window.showToast('ဇာတ်လိုက် နာမ်စားနှင့် အရေးအသားဟန် သတ်မှတ်ပြီးပါပြီ');
        };

        window.openAdvancedNotesModal = function() {
            var area = document.getElementById('userNotesInput');
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            if (area) area.value = prof.notes || '';
            lastRecordedNoteValue = prof.notes || '';
            var toneSel = document.getElementById('noteTonePresetSelect');
            if (toneSel) toneSel.value = prof.tonePreset || '';
            window.syncNoteProfileDropdowns();
            window.updateNoteStatsAndCards();
            var modal = document.getElementById('notesModal');
            if (modal && modal.classList.contains('hidden')) window.toggleModal('notesModal');
        };

        window.setNoteCategoryFilter = function(cat) {
            currentNoteCategoryFilter = cat;
            var chips = document.querySelectorAll('#noteCategoryFilterChips .note-cat-chip');
            chips.forEach(function(btn) {
                if (btn.getAttribute('data-cat') === cat) btn.classList.add('active');
                else btn.classList.remove('active');
            });
            if (cat !== 'ALL' && currentNoteEditorViewMode === 'text') {
                window.setNoteEditorViewMode('cards');
            } else {
                window.updateNoteStatsAndCards();
            }
        };

        window.setNoteEditorViewMode = function(mode) {
            currentNoteEditorViewMode = mode;
            var textContainer = document.getElementById('noteTextEditorContainer');
            var cardsContainer = document.getElementById('noteCardsListContainer');
            var textBtn = document.getElementById('noteViewModeTextBtn');
            var cardsBtn = document.getElementById('noteViewModeCardsBtn');

            if (mode === 'cards') {
                if (textContainer) textContainer.classList.add('hidden');
                if (cardsContainer) { cardsContainer.classList.remove('hidden'); cardsContainer.classList.add('flex'); }
                if (cardsBtn) { cardsBtn.className = 'px-2 py-1 rounded-md text-[11px] font-semibold bg-amber-500 text-white'; }
                if (textBtn) { textBtn.className = 'px-2 py-1 rounded-md text-[11px] font-semibold text-slate-300'; }
                window.renderNoteCardsList();
            } else {
                if (cardsContainer) { cardsContainer.classList.add('hidden'); cardsContainer.classList.remove('flex'); }
                if (textContainer) textContainer.classList.remove('hidden');
                if (textBtn) { textBtn.className = 'px-2 py-1 rounded-md text-[11px] font-semibold bg-amber-500 text-white'; }
                if (cardsBtn) { cardsBtn.className = 'px-2 py-1 rounded-md text-[11px] font-semibold text-slate-300'; }
            }
        };

        window.updateNoteStatsAndCards = function() {
            var area = document.getElementById('userNotesInput');
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var textVal = area ? area.value : ((prof && prof.notes) || '');
            var entries = parseAllNoteEntries(textVal);
            var archivedEntries = parseAllNoteEntries((prof && prof.archivedNotes) || '');

            var totalArchivedAllProfiles = 0;
            Object.keys(noteProfilesStore).forEach(function(k) {
                totalArchivedAllProfiles += parseAllNoteEntries(noteProfilesStore[k].archivedNotes).length;
            });

            var topBadge = document.getElementById('topNavNoteCountBadge');
            var modalBadge = document.getElementById('noteTotalTermsBadge');
            var active500Badge = document.getElementById('noteActive500StatusBadge');
            var archivedBadge = document.getElementById('noteArchivedCountBadge');
            var archivedPreview = document.getElementById('archivedGlossaryReadonlyPreview');

            if (topBadge) {
                topBadge.textContent = entries.length + '/500' + (totalArchivedAllProfiles > 0 ? (' (+' + totalArchivedAllProfiles + ')') : '');
            }
            if (modalBadge) modalBadge.textContent = entries.length;
            if (active500Badge) active500Badge.textContent = 'လက်ရှိ Note: ' + entries.length + ' / 500 ခု';
            if (archivedBadge) archivedBadge.textContent = '📦 သိမ်းပြီးသား (AI အသုံးပြုနေ): ' + archivedEntries.length + ' ခု';
            if (archivedPreview) archivedPreview.value = (prof && prof.archivedNotes) ? prof.archivedNotes : '';

            window.updateNoteBadge((entries.length > 0 || totalArchivedAllProfiles > 0) ? '1' : '');

            if (currentNoteEditorViewMode === 'cards') {
                window.renderNoteCardsList();
            }
        };

        window.renderNoteCardsList = function() {
            var container = document.getElementById('noteCardsListContainer');
            var area = document.getElementById('userNotesInput');
            if (!container || !area) return;

            var searchQ = (document.getElementById('noteSearchFilterInput') ? document.getElementById('noteSearchFilterInput').value : '').trim().toLowerCase();
            var entries = parseAllNoteEntries(area.value);

            var filtered = entries.filter(function(item) {
                var catMatch = (currentNoteCategoryFilter === 'ALL') || (item.category === currentNoteCategoryFilter);
                var qMatch = !searchQ || item.raw.toLowerCase().indexOf(searchQ) !== -1;
                return catMatch && qMatch;
            });

            if (filtered.length === 0) {
                container.innerHTML = '<div class="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400 text-center">ဤကဏ္ဍတွင် ဝေါဟာရ မရှိသေးပါ</div>';
                return;
            }

            container.innerHTML = filtered.map(function(item) {
                return '<div class="p-2.5 rounded-xl bg-slate-900/95 border border-slate-800 hover:border-amber-500/40 flex items-center justify-between gap-2">' +
                    '<div class="min-w-0 flex-1">' +
                        '<div class="flex items-center gap-1.5">' +
                            '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold shrink-0">' + escapeHtml(item.category) + '</span>' +
                            '<span class="text-xs font-bold text-white truncate">' + escapeHtml(item.source) + '</span>' +
                        '</div>' +
                        '<div class="text-xs text-emerald-300 mt-0.5 truncate">➔ ' + escapeHtml(item.target || '(ဘာသာပြန်မထည့်ရသေး)') + '</div>' +
                    '</div>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                        '<button type="button" onclick="window.editNoteCardEntry(' + item.lineIndex + ')" class="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-semibold">ပြင်ရန်</button>' +
                        '<button type="button" onclick="window.deleteNoteCardEntry(' + item.lineIndex + ')" class="px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-bold">✕</button>' +
                    '</div>' +
                '</div>';
            }).join('');
        };

        window.editNoteCardEntry = function(lineIndex) {
            var area = document.getElementById('userNotesInput');
            if (!area) return;
            var lines = area.value.split(/\n+/);
            var parsed = parseNoteLineStructured(lines[lineIndex], lineIndex);
            if (!parsed) return;

            var catSel = document.getElementById('quickTermCategory');
            var srcEl = document.getElementById('quickTermSource');
            var tgtEl = document.getElementById('quickTermTarget');
            if (catSel && Array.prototype.some.call(catSel.options, function(o) { return o.value === parsed.category; })) {
                catSel.value = parsed.category;
            }
            if (srcEl) srcEl.value = parsed.source;
            if (tgtEl) { tgtEl.value = parsed.target; tgtEl.focus(); }
            window.deleteNoteCardEntry(lineIndex, true);
            window.showToast('အပေါ်ရှိ အကွက်တွင် ပြင်ဆင်ပြီး "+ ထည့်မည်" ကို ပြန်နှိပ်ပါ');
        };

        window.deleteNoteCardEntry = function(lineIndex, silent) {
            var area = document.getElementById('userNotesInput');
            if (!area) return;
            pushNoteUndoState(area.value);
            var lines = area.value.split(/\n+/);
            lines.splice(lineIndex, 1);
            area.value = lines.join('\n');
            lastRecordedNoteValue = area.value;
            window.saveUserNotes(true);
            if (!silent) window.showToast('ဝေါဟာရကို ဖျက်လိုက်ပါပြီ');
        };

        window.onNoteSearchInput = function(query) {
            window.filterGlossaryNotePreview(query);
            if (currentNoteEditorViewMode === 'cards') {
                window.renderNoteCardsList();
            }
        };

        window.scanMatchingTermsInSource = function() {
            var srcText = (document.getElementById('sourceText') ? document.getElementById('sourceText').value : '').trim();
            if (!srcText) {
                window.showToast('စစ်ဆေးရန် Home ရှိ မူရင်းဝတ္ထုစာသား (Source) အကွက်ထဲတွင် စာသား အရင်ထည့်ပါ');
                return;
            }
            var combinedEntries = parseAllNoteEntries(
                getProfileCombinedText(noteProfilesStore.global) + '\n' +
                (activeNoteProfileId !== 'global' ? getProfileCombinedText(noteProfilesStore[activeNoteProfileId]) : '')
            );
            var srcLower = srcText.toLowerCase();
            var matched = [];
            var seen = {};
            for (var i = 0; i < combinedEntries.length; i++) {
                var item = combinedEntries[i];
                var key = normalizeGlossaryLookupKey(item.source);
                if (!seen[key] && key.length >= 2 && srcLower.indexOf(item.source.toLowerCase()) !== -1) {
                    seen[key] = true;
                    matched.push(item);
                }
            }
            var preview = document.getElementById('glossarySearchMatchPreview');
            if (!preview) return;
            preview.classList.remove('hidden');
            if (matched.length === 0) {
                preview.innerHTML = '<div class="text-xs text-slate-400">လက်ရှိ မူရင်းစာသားထဲတွင် Note နှင့် သိမ်းပြီးသားထဲ မှတ်ထားသော ဝေါဟာရ မတွေ့ရှိသေးပါ</div>';
            } else {
                preview.innerHTML = '<div class="text-[11px] text-sky-300 font-bold mb-1.5">🎯 လက်ရှိ မူရင်းစာသားထဲတွင် ပါဝင်နေသော ဝေါဟာရ (' + matched.length + ') ခု:</div>' +
                    '<div class="text-xs text-slate-200 max-h-32 overflow-y-auto space-y-1">' +
                    matched.map(function(m) {
                        return '<div>• <span class="text-amber-300">[' + escapeHtml(m.category) + ']</span> <b>' + escapeHtml(m.source) + '</b> ➔ <span class="text-emerald-300">' + escapeHtml(m.target) + '</span></div>';
                    }).join('') +
                    '</div>';
            }
            window.showToast('မူရင်းစာသားထဲမှ ကိုက်ညီသော ဝေါဟာရ (' + matched.length + ') ခု စစ်ဆေးတွေ့ရှိပါသည်');
        };

        window.applyGlossaryToTranslatedOutput = function() {
            var outArea = document.getElementById('translatedText');
            if (!outArea || !outArea.value.trim()) {
                window.showToast('အစားထိုးရန် ဘာသာပြန်ပြီးသား စာသား မရှိသေးပါ');
                return;
            }
            var entries = parseAllNoteEntries(
                (activeNoteProfileId !== 'global' ? getProfileCombinedText(noteProfilesStore[activeNoteProfileId]) : '') + '\n' +
                getProfileCombinedText(noteProfilesStore.global)
            );
            entries.sort(function(a, b) { return b.source.length - a.source.length; });
            var text = outArea.value;
            var replacedCount = 0;
            for (var i = 0; i < entries.length; i++) {
                var item = entries[i];
                if (!item.source || !item.target || item.source === item.target) continue;
                var escapedSrc = item.source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                var isAsciiWord = /^[A-Za-z0-9\s\-']+$/.test(item.source);
                var re = isAsciiWord ? new RegExp('\\b' + escapedSrc + '\\b', 'gi') : new RegExp(escapedSrc, 'g');
                var matches = text.match(re);
                if (matches && matches.length > 0) {
                    replacedCount += matches.length;
                    text = text.replace(re, item.target);
                }
            }
            if (replacedCount > 0) {
                outArea.value = text;
                window.updateCharCount();
                window.saveWorkspaceDraft();
                window.showToast('ဝေါဟာရများအတိုင်း (' + replacedCount + ') နေရာ တိုက်ရိုက်အစားထိုးပြင်ဆင်ပြီးပါပြီ');
            } else {
                window.showToast('ဘာသာပြန်စာသားထဲတွင် မပြန်ရသေးသော ဝေါဟာရ မကျန်ရှိပါ');
            }
        };

        // ================= DEDICATED 150-CHAPTER EXTRACTED SOURCE VAULT (CHAPTER # & ASCENDING SORT) =================
        var MAX_EXTRACTED_VAULT_ITEMS = 150;

        function convertMyanmarDigitsToLatin(str) {
            var map = { '၀':'0','၁':'1','၂':'2','၃':'3','၄':'4','၅':'5','၆':'6','၇':'7','၈':'8','၉':'9' };
            return String(str || '').replace(/[၀-၉]/g, function(ch) { return map[ch] || ch; });
        }

        function extractChapterNumberFromSource(title, url, text) {
            var cleanUrl = String(url || '').trim();
            var cleanTitle = convertMyanmarDigitsToLatin(String(title || '').trim());
            var firstLines = convertMyanmarDigitsToLatin(String(text || '').split(/\r?\n/).slice(0, 3).join(' '));

            // 1. Check URL patterns first (wuxiaspot.com / fanmtl.com e.g. ..._46.html, /chapter-46.html)
            if (cleanUrl) {
                var urlNoQuery = cleanUrl.split('#')[0].split('?')[0];
                var mUrl = urlNoQuery.match(/(?:_|chapter[-_\/]?|ch[-_\/]?|chap[-_\/]?)(\d+)(?:\.html?|\/)?$/i)
                    || urlNoQuery.match(/(\d+)(?:\.html?|\/)?$/i);
                if (mUrl && mUrl[1]) {
                    var nUrl = parseInt(mUrl[1], 10);
                    if (!isNaN(nUrl)) return nUrl;
                }
            }

            // 2. Check Title & top lines for Chapter / Ch. / အခန်း / 第...章
            var sourcesToCheck = [cleanTitle, firstLines];
            for (var i = 0; i < sourcesToCheck.length; i++) {
                var s = sourcesToCheck[i];
                if (!s) continue;
                var m = s.match(/(?:chapter|chap\.?|ch\.?)\s*[:\-#]?\s*(\d+)/i)
                    || s.match(/အခန်း\s*[\(\[（]?\s*(\d+)/)
                    || s.match(/第\s*(\d+)\s*章/);
                if (m && m[1]) {
                    var nTxt = parseInt(m[1], 10);
                    if (!isNaN(nTxt)) return nTxt;
                }
            }

            // 3. Leading number in title (e.g. "46 - The Beginning")
            var mLead = cleanTitle.match(/^(\d{1,6})(?:\s*[-:.]|\b)/);
            if (mLead && mLead[1]) {
                var nLead = parseInt(mLead[1], 10);
                if (!isNaN(nLead)) return nLead;
            }

            return null;
        }

        function sortExtractedVaultAscending(list) {
            if (!Array.isArray(list)) return [];
            for (var i = 0; i < list.length; i++) {
                var it = list[i];
                if (it && (typeof it.chapterNum !== 'number' || isNaN(it.chapterNum))) {
                    var detected = extractChapterNumberFromSource(it.title, it.url, it.text);
                    it.chapterNum = detected;
                }
            }
            list.sort(function(a, b) {
                var hasA = (typeof a.chapterNum === 'number' && !isNaN(a.chapterNum));
                var hasB = (typeof b.chapterNum === 'number' && !isNaN(b.chapterNum));
                if (hasA && hasB) {
                    if (a.chapterNum !== b.chapterNum) return a.chapterNum - b.chapterNum;
                    return (a.timestamp || 0) - (b.timestamp || 0);
                }
                if (hasA && !hasB) return -1;
                if (!hasA && hasB) return 1;
                return (a.timestamp || 0) - (b.timestamp || 0);
            });
            return list;
        }

        function getExtractedVault() {
            if (cachedExtractedVault) return cachedExtractedVault;
            var raw = safeGetItem('nf_extracted_vault_150', '[]');
            try {
                var arr = JSON.parse(raw);
                cachedExtractedVault = sortExtractedVaultAscending(Array.isArray(arr) ? arr : []);
            } catch (e) {
                cachedExtractedVault = [];
            }
            return cachedExtractedVault;
        }

        function persistExtractedVault(list) {
            list = sortExtractedVaultAscending(list);
            if (list.length > MAX_EXTRACTED_VAULT_ITEMS) {
                list = list.slice(list.length - MAX_EXTRACTED_VAULT_ITEMS);
            }
            cachedExtractedVault = list;
            safeSetItem('nf_extracted_vault_150', JSON.stringify(list));
            idbSaveKey('nf_extracted_vault_150', list);
            window.renderExtractedVaultList();
        }

        window.addChapterToExtractedVault = function(title, url, text) {
            var cleanText = String(text || '').trim();
            if (!cleanText) return;
            var list = getExtractedVault();
            var cleanUrl = String(url || '').trim();
            var detectedNum = extractChapterNumberFromSource(title, cleanUrl, cleanText);
            var cleanTitle = String(title || '').trim();
            if (!cleanTitle || /^https?:\/\//i.test(cleanTitle)) {
                var firstLine = cleanText.split(/\r?\n/)[0].trim().slice(0, 75);
                cleanTitle = firstLine || (detectedNum !== null ? ('Chapter ' + detectedNum) : ('Chapter ' + (list.length + 1)));
            }

            var textSig = cleanText.slice(0, 180);
            var existingIdx = -1;
            for (var i = 0; i < list.length; i++) {
                var sameText = list[i].text && list[i].text.slice(0, 180) === textSig;
                var sameUrlAndNum = cleanUrl && list[i].url === cleanUrl && list[i].chapterNum === detectedNum;
                var sameNumAndText = detectedNum !== null && list[i].chapterNum === detectedNum && sameText;
                if (sameUrlAndNum || sameNumAndText || sameText) {
                    existingIdx = i;
                    break;
                }
            }
            var itemObj = {
                id: existingIdx !== -1 ? list[existingIdx].id : ('ev_' + Date.now() + '_' + Math.floor(Math.random() * 10000)),
                chapterNum: detectedNum,
                title: cleanTitle,
                url: cleanUrl,
                text: cleanText,
                timestamp: Date.now()
            };
            if (existingIdx !== -1) {
                list[existingIdx] = itemObj;
            } else {
                list.push(itemObj);
            }
            persistExtractedVault(list);
        };

        window.saveCurrentSourceBoxToVault = function() {
            var srcEl = document.getElementById('sourceText');
            var urlEl = document.getElementById('novelUrl');
            var text = srcEl ? srcEl.value.trim() : '';
            if (!text) {
                window.showToast('သိမ်းဆည်းရန် မူရင်းစာသား (Source) အကွက်ထဲတွင် စာသားမရှိသေးပါ');
                return;
            }
            var firstLine = text.split('\n')[0].trim().slice(0, 75);
            var url = urlEl ? urlEl.value.trim() : '';
            var chNum = extractChapterNumberFromSource(firstLine, url, text);
            var title = firstLine || (chNum !== null ? ('Chapter ' + chNum) : 'Extracted Chapter');
            window.addChapterToExtractedVault(title, url, text);
            window.showToast((chNum !== null ? ('Chapter ' + chNum + ' ကို ') : 'မူရင်းအခန်းကို ') + '၁၅၀ ခန်း သိုလှောင်ခန်းထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
        };

        window.toggleExtractedVaultBody = function() {
            var box = document.getElementById('extractedVaultListContainer');
            var btn = document.getElementById('toggleVaultBtn');
            if (!box) return;
            isExtractedVaultExpanded = !isExtractedVaultExpanded;
            if (isExtractedVaultExpanded) {
                box.classList.remove('hidden');
                if (btn) btn.textContent = '▾ စာရင်းပိတ်ရန်';
            } else {
                box.classList.add('hidden');
                if (btn) btn.textContent = '▸ စာရင်းကြည့်ရန်';
            }
        };

        window.loadExtractedVaultItem = function(id) {
            var list = getExtractedVault();
            var item = list.find(function(x) { return x.id === id; });
            if (!item) return;
            var srcEl = document.getElementById('sourceText');
            var urlEl = document.getElementById('novelUrl');
            if (srcEl) srcEl.value = item.text;
            if (urlEl && item.url) urlEl.value = item.url;
            window.updateCharCount();
            window.saveWorkspaceDraft();
            var labelText = (typeof item.chapterNum === 'number' && !isNaN(item.chapterNum))
                ? ('Chapter ' + item.chapterNum)
                : item.title;
            window.showToast('"' + labelText + '" ကို မူရင်းစာသားအကွက်ထဲသို့ ထည့်သွင်းပြီးပါပြီ');
        };

        window.deleteExtractedVaultItem = function(id) {
            var list = getExtractedVault().filter(function(x) { return x.id !== id; });
            persistExtractedVault(list);
            window.showToast('သိမ်းထားသော အခန်းကို ဖျက်လိုက်ပါပြီ');
        };

        window.clearAllExtractedVault = function() {
            var list = getExtractedVault();
            if (list.length === 0) {
                window.showToast('ဖျက်စရာ သိမ်းထားသော အခန်းမရှိသေးပါ');
                return;
            }
            window.askConfirmModal('သိမ်းဆည်းထားသော မူရင်းအခန်း (' + list.length + ') ခန်းလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                persistExtractedVault([]);
                window.showToast('၁၅၀ ခန်း သိုလှောင်ခန်း စာရင်းအားလုံးကို ရှင်းလင်းပြီးပါပြီ');
            });
        };

        window.renderExtractedVaultList = function() {
            var container = document.getElementById('extractedVaultListContainer');
            var badge = document.getElementById('extractedVaultCountBadge');
            var list = sortExtractedVaultAscending(getExtractedVault());
            if (badge) badge.textContent = list.length + ' / ' + MAX_EXTRACTED_VAULT_ITEMS + ' ခန်း (အသေး → အကြီး)';
            if (!container) return;

            if (list.length === 0) {
                container.innerHTML = '<div class="text-[11px] text-slate-400 px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80">Link မှ စာသားဆွဲထုတ်တိုင်း ဤနေရာတွင် Chapter နံပါတ်အလိုက် အသေးမှ အကြီး အလိုအလျောက် စီ၍ ၁၅၀ ခန်းအထိ သိမ်းဆည်းပေးပါမည်။</div>';
                return;
            }

            container.innerHTML = list.map(function(item, idx) {
                var hasChNum = (typeof item.chapterNum === 'number' && !isNaN(item.chapterNum));
                var chBadgeText = hasChNum ? ('Chapter ' + item.chapterNum) : ('#' + (idx + 1));
                var isScanned = isChapterGlossaryScanned(item);
                var scannedTag = isScanned
                    ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-semibold shrink-0">✓ ရှာပြီး</span>'
                    : '';
                return '<div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/40 flex items-center justify-between gap-2">' +
                    '<div onclick="window.loadExtractedVaultItem(\'' + item.id + '\')" class="min-w-0 flex-1 cursor-pointer">' +
                        '<div class="flex items-center gap-1.5 min-w-0">' +
                            '<span class="px-2 py-0.5 rounded-md bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[11px] font-bold shrink-0">' + escapeHtml(chBadgeText) + '</span>' +
                            scannedTag +
                            '<span class="text-xs font-semibold text-slate-100 truncate">' + escapeHtml(item.title) + '</span>' +
                        '</div>' +
                        '<div class="text-[10px] text-slate-400 truncate mt-0.5">' + item.text.length.toLocaleString() + ' စာလုံး • ' + formatTimeAgo(item.timestamp) + '</div>' +
                    '</div>' +
                    '<div class="flex items-center gap-1 shrink-0">' +
                        '<button type="button" onclick="window.loadExtractedVaultItem(\'' + item.id + '\')" class="px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-[11px] font-semibold">ထည့်မည်</button>' +
                        '<button type="button" onclick="window.deleteExtractedVaultItem(\'' + item.id + '\')" class="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-bold">✕</button>' +
                    '</div>' +
                '</div>';
            }).join('');
        };

        // ================= UPGRADED WUXIASPOT.COM & FANMTL.COM MULTI-ENGINE EXTRACTOR =================
        function normalizeNovelTargetUrl(rawUrl) {
            var u = String(rawUrl || '').trim();
            if (!u) return '';
            // Auto-fix common typo wuxaispot.com -> wuxiaspot.com
            u = u.replace(/wuxaispot\.com/gi, 'wuxiaspot.com');
            if (!/^https?:\/\//i.test(u)) {
                u = 'https://' + u;
            }
            return u;
        }

        function isBlockedByCloudflareOrBotWall(text) {
            if (!text || text.length < 80) return true;
            var sample = text.slice(0, 4500);
            var blockPatterns = [
                /Just a moment\.\.\./i,
                /Attention Required!\s*\|\s*Cloudflare/i,
                /Checking your browser before accessing/i,
                /Enable JavaScript and cookies to continue/i,
                /cf-browser-verification/i,
                /cf-challenge/i,
                /Verify you are human/i,
                /Please wait\.\.\.\s*We are checking your browser/i,
                /Ray ID:\s*[a-f0-9]+/i,
                /Error 1020|Error 1015|Access denied\s*\|\s*.*used Cloudflare/i,
                /"code":\s*429|"status":\s*429|Rate limit exceeded/i
            ];
            for (var i = 0; i < blockPatterns.length; i++) {
                if (blockPatterns[i].test(sample) && text.length < 18000) {
                    return true;
                }
            }
            return false;
        }

        function isJunkNovelLine(line) {
            var s = String(line || '').trim();
            if (!s) return true;
            var junkRegexes = [
                /^(prev|previous|next|index|home|novel|novels|login|register|search|bookmark|report|comment|comments|chapters|chapter list|table of contents|font|font size|background|settings|share|menu|close|back to top)$/i,
                /^(prev\s*chapter|next\s*chapter|previous\s*chapter|go to index|add to library|report chapter|leave a comment)$/i,
                /^(«\s*prev|next\s*»|←\s*prev|next\s*→|<<|>>|\|)$/i,
                /^(wuxiaspot|fanmtl|wuxiaspot\.com|fanmtl\.com|read\s+.*(fanmtl|wuxiaspot))/i,
                /^(if you find any errors|please let us know|report error|advertisement|sponsored|support us|join our discord|copyright\s*©)/i,
                /^\[?(prev|next|index|home|chapter list|table of contents)\]?\(.*\)$/i,
                /^!\[.*\]\(.*\)$/,
                /^https?:\/\/\S+$/i,
                /^(A-|A\+|100%|Aa|Roboto|Merriweather|Dark|Light|Sepia)$/i
            ];
            for (var i = 0; i < junkRegexes.length; i++) {
                if (junkRegexes[i].test(s)) return true;
            }
            return false;
        }

        function stripNovelSiteBoilerplateText(rawText) {
            var text = String(rawText || '')
                .replace(/\r\n/g, '\n')
                .replace(/^Title:\s*/gim, '')
                .replace(/^URL Source:.*\n?/gim, '')
                .replace(/^Published Time:.*\n?/gim, '')
                .replace(/^Markdown Content:\s*\n?/gim, '')
                .replace(/^Warning:.*\n?/gim, '');

            // Convert markdown links [Text](url) -> Text (drop nav links)
            text = text.replace(/\[([^\]]{1,80})\]\((https?:\/\/[^)]+)\)/g, function(full, label) {
                if (isJunkNovelLine(label) || /^(prev|next|index|home|novel|genre|tag|author|search|login|register|bookmark|report)/i.test(label.trim())) {
                    return '';
                }
                return label;
            });
            // Strip markdown images & horizontal rules
            text = text.replace(/!\[[^\]]*\]\([^)]+\)/g, '');
            text = text.replace(/^[-=*_]{3,}\s*$/gm, '');

            var lines = text.split('\n');
            var cleaned = [];
            var extractedTitle = '';
            var startedStory = false;

            for (var i = 0; i < lines.length; i++) {
                var line = lines[i].replace(/^#+\s*/, '').replace(/\s+/g, ' ').trim();
                if (!line) continue;
                if (isJunkNovelLine(line)) {
                    // If we already collected substantial story text and hit footer markers, stop!
                    if (startedStory && cleaned.length > 6 && /^(report|leave a comment|comments|copyright|prev\s*chapter|next\s*chapter|if you find any errors)/i.test(line)) {
                        break;
                    }
                    continue;
                }
                if (!extractedTitle && (/chapter\s*\d+/i.test(line) || /ch\.?\s*\d+/i.test(line) || /^第.+章/.test(line))) {
                    extractedTitle = line;
                    startedStory = true;
                    continue;
                }
                // Skip short menu items before the story actually starts
                if (!startedStory && line.length < 35 && cleaned.length === 0 && !/[.!?。！？]$/.test(line)) {
                    if (/^(ranking|latest|completed|popular|genre|status|all novels|updates|history|tags)/i.test(line)) {
                        continue;
                    }
                }
                if (line.length > 35 || /[.!?。！？"”]$/.test(line)) {
                    startedStory = true;
                }
                cleaned.push(line);
            }

            // Trim trailing navigation / copyright lines
            while (cleaned.length > 0 && (isJunkNovelLine(cleaned[cleaned.length - 1]) || /^(©|copyright|all rights reserved|fanmtl|wuxiaspot|privacy policy|dmca|contact us)/i.test(cleaned[cleaned.length - 1]))) {
                cleaned.pop();
            }

            if (!extractedTitle && cleaned.length > 0 && cleaned[0].length < 110) {
                extractedTitle = cleaned.shift();
            }

            return {
                title: extractedTitle,
                text: cleaned.join('\n\n').trim()
            };
        }

        function decodeMhtmlIfNeeded(rawContent) {
            var str = String(rawContent || '');
            if (!/Content-Type:\s*multipart\/related/i.test(str) && !/Content-Transfer-Encoding:\s*quoted-printable/i.test(str)) {
                return str;
            }
            var htmlStart = str.search(/<html[\s>]|<!DOCTYPE html/i);
            if (htmlStart !== -1) {
                str = str.slice(htmlStart);
            }
            // Decode soft line breaks and quoted-printable hex sequences
            str = str.replace(/=\r?\n/g, '').replace(/=([0-9A-Fa-f]{2})/g, function(_, hex) {
                return String.fromCharCode(parseInt(hex, 16));
            });
            return str;
        }

        function cleanExtractedNovelHtml(htmlString) {
            var decoded = decodeMhtmlIfNeeded(htmlString);
            var parser = new DOMParser();
            var doc = parser.parseFromString(decoded, 'text/html');

            // Remove ads, navbars, scripts, and WuxiaSpot/FanMTL chrome
            var removeSelectors = [
                'script', 'style', 'noscript', 'iframe', 'header', 'footer', 'nav', 'aside', 'form', 'ins',
                '.ads', '.adsbox', '.adsbygoogle', '.advertisement', '.ad-box', '.ad-container',
                '.social-share', '.comments', '#comments', '.disqus',
                '.chapternav', '.chapter-nav', '.nav-links', '.prevchap', '.nextchap', '.action-select',
                '.breadcrumb', '.breadcrumbs', '.menu', '.sidebar', '.report', '.chapter-actions',
                '.font-settings', '.setting-box', 'button', 'select'
            ];
            removeSelectors.forEach(function(sel) {
                doc.querySelectorAll(sel).forEach(function(el) { el.remove(); });
            });

            // Site-specific title selectors for wuxiaspot.com & fanmtl.com first
            var titleSelectors = [
                '.titles h2', '.titles h1', 'h1.chapter-title', '.chapter-title',
                '.chr-title', '.chap-title', 'article h1', 'h2', 'h1', 'title'
            ];
            var extractedTitle = '';
            for (var t = 0; t < titleSelectors.length; t++) {
                var tEl = doc.querySelector(titleSelectors[t]);
                if (tEl) {
                    var tTxt = tEl.textContent.replace(/\s+/g, ' ').trim();
                    if (tTxt && !/^(wuxiaspot|fanmtl|home)$/i.test(tTxt)) {
                        extractedTitle = tTxt.replace(/\s*[-|–]\s*(WuxiaSpot|FanMTL).*$/i, '').trim();
                        break;
                    }
                }
            }

            // Site-specific content selectors for wuxiaspot.com & fanmtl.com first
            var contentSelectors = [
                '.chapter-content', '#chapter-content', '#chr-content', '.chr-content',
                '.chapter-c', '#chapter-c', '.chapter-body', '#chapter-body',
                '.reading-content', '#content', '.entry-content', '.post-content',
                'article .content', 'article', 'main'
            ];

            var bestContainer = null;
            var maxLen = 0;

            for (var i = 0; i < contentSelectors.length; i++) {
                var candidates = doc.querySelectorAll(contentSelectors[i]);
                for (var j = 0; j < candidates.length; j++) {
                    var txt = candidates[j].textContent.trim();
                    if (txt.length > maxLen && txt.length > 120) {
                        maxLen = txt.length;
                        bestContainer = candidates[j];
                    }
                }
                if (bestContainer && maxLen > 300) break;
            }

            if (!bestContainer) bestContainer = doc.body;

            var paragraphs = [];
            var pNodes = bestContainer.querySelectorAll('p');
            if (pNodes.length >= 3) {
                pNodes.forEach(function(node) {
                    var line = node.textContent.replace(/\s+/g, ' ').trim();
                    if (line.length > 1 && !isJunkNovelLine(line)) {
                        paragraphs.push(line);
                    }
                });
            }

            var finalText = '';
            if (paragraphs.length >= 3) {
                finalText = paragraphs.join('\n\n');
            } else {
                // Handle <br>-separated chapters (common on MTL sites)
                var rawHtml = bestContainer.innerHTML
                    .replace(/<br\s*\/?>/gi, '\n')
                    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n\n');
                var tmpDiv = document.createElement('div');
                tmpDiv.innerHTML = rawHtml;
                var rawLines = (tmpDiv.textContent || '').split('\n');
                var filteredLines = [];
                for (var k = 0; k < rawLines.length; k++) {
                    var ln = rawLines[k].replace(/\s+/g, ' ').trim();
                    if (ln && !isJunkNovelLine(ln)) filteredLines.push(ln);
                }
                finalText = filteredLines.join('\n\n');
            }

            finalText = finalText
                .replace(/\r\n/g, '\n')
                .replace(/[ \t]+\n/g, '\n')
                .replace(/\n{3,}/g, '\n\n')
                .trim();

            return {
                title: extractedTitle,
                text: finalText
            };
        }

        async function fetchWithTimeout(resourceUrl, options, timeoutMs, externalSignal) {
            var controller = new AbortController();
            var timer = setTimeout(function() { controller.abort(); }, timeoutMs || 12000);
            var onExternalAbort = function() { controller.abort(); };
            if (externalSignal) {
                if (externalSignal.aborted) {
                    clearTimeout(timer);
                    throw new DOMException('Aborted', 'AbortError');
                }
                externalSignal.addEventListener('abort', onExternalAbort, { once: true });
            }
            try {
                var opts = Object.assign({}, options || {}, { signal: controller.signal });
                return await fetch(resourceUrl, opts);
            } finally {
                clearTimeout(timer);
                if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
            }
        }

        window.stepNovelUrlChapter = function(delta) {
            var urlInput = document.getElementById('novelUrl');
            if (!urlInput) return;
            var url = normalizeNovelTargetUrl(urlInput.value);
            if (!url) {
                window.showToast('အခန်းနံပါတ် ပြောင်းလဲရန် Link ကို အရင်ထည့်ပါ');
                return;
            }
            var updated = false;
            var newUrl = url.replace(/(\d+)(?!.*\d)/, function(match) {
                var num = parseInt(match, 10);
                var nextNum = Math.max(1, num + delta);
                updated = true;
                return String(nextNum);
            });
            if (!updated) {
                window.showToast('ဤ Link ထဲတွင် ပြောင်းလဲရန် အခန်းနံပါတ် ဂဏန်းမတွေ့ပါ');
                return;
            }
            urlInput.value = newUrl;
            window.saveWorkspaceDraft();
            window.extractNovelFromUrl();
        };

        window.extractNovelFromUrl = async function() {
            var urlInput = document.getElementById('novelUrl');
            var url = normalizeNovelTargetUrl(urlInput ? urlInput.value : '');
            if (!url) {
                window.showToast('wuxiaspot.com သို့မဟုတ် fanmtl.com Link ကို အရင်ထည့်သွင်းပါ');
                return;
            }
            if (urlInput) urlInput.value = url;

            if (activeTranslationAbortController) {
                activeTranslationAbortController.abort();
            }
            activeTranslationAbortController = new AbortController();
            var signal = activeTranslationAbortController.signal;

            var btn = document.getElementById('extractBtn');
            if (btn) btn.disabled = true;

            var extractedTitle = '';
            var extractedText = '';
            var successEngineName = '';

            // Build Multi-Engine Fetch Cascade (Works on Phone & Computer)
            var engines = [];
            var customWorker = safeGetItem('nf_custom_proxy_url', '').trim();
            if (customWorker) {
                engines.push({
                    name: 'Custom Worker Proxy',
                    type: 'html',
                    url: customWorker.indexOf('=') !== -1 ? (customWorker + encodeURIComponent(url)) : (customWorker.replace(/\/+$/, '') + '/?url=' + encodeURIComponent(url))
                });
            }

            var noProtoUrl = url.replace(/^https?:\/\//i, '');
            engines.push(
                { name: 'Jina Reader (HTTPS)', type: 'jina', url: 'https://r.jina.ai/' + url },
                { name: 'Jina Reader (HTTP)', type: 'jina', url: 'https://r.jina.ai/http://' + noProtoUrl },
                { name: 'CodeTabs Proxy', type: 'html', url: 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(url) },
                { name: 'AllOrigins Raw', type: 'html', url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent(url) },
                { name: 'AllOrigins JSON', type: 'allorigins_json', url: 'https://api.allorigins.win/get?url=' + encodeURIComponent(url) },
                { name: 'CorsProxy.io', type: 'html', url: 'https://corsproxy.io/?url=' + encodeURIComponent(url) },
                { name: 'Cors.lol', type: 'html', url: 'https://api.cors.lol/?url=' + encodeURIComponent(url) },
                { name: 'ThingProxy', type: 'html', url: 'https://thingproxy.freeboard.io/fetch/' + url }
            );

            for (var i = 0; i < engines.length; i++) {
                if (signal.aborted) break;
                var eng = engines[i];
                setStatusBar(true, 'Engine ' + (i + 1) + '/' + engines.length + ' (' + eng.name + ') ဖြင့် စာသားဆွဲထုတ်နေပါသည်...', true);

                try {
                    var res = await fetchWithTimeout(eng.url, { method: 'GET' }, 13000, signal);
                    if (!res.ok) continue;

                    var rawPayload = '';
                    if (eng.type === 'allorigins_json') {
                        var jsonObj = await res.json();
                        rawPayload = (jsonObj && jsonObj.contents) ? jsonObj.contents : '';
                    } else {
                        rawPayload = await res.text();
                    }

                    if (!rawPayload || isBlockedByCloudflareOrBotWall(rawPayload)) {
                        continue;
                    }

                    var parsed = (eng.type === 'jina' || !/<html|<body|<p[\s>]|<div[\s>]/i.test(rawPayload))
                        ? stripNovelSiteBoilerplateText(rawPayload)
                        : cleanExtractedNovelHtml(rawPayload);

                    if (parsed.text && parsed.text.length >= 160 && !isBlockedByCloudflareOrBotWall(parsed.text)) {
                        extractedTitle = parsed.title;
                        extractedText = parsed.text;
                        successEngineName = eng.name;
                        break;
                    }
                } catch (err) {
                    if (err && err.name === 'AbortError' && signal.aborted) {
                        break;
                    }
                }
            }

            if (btn) btn.disabled = false;
            activeTranslationAbortController = null;
            setStatusBar(false);

            if (signal.aborted) {
                return;
            }

            if (!extractedText || extractedText.length < 80) {
                window.showToast('Cloudflare တင်းကျပ်စွာ ပိတ်ထားပါသည် — "🛠 Cloudflare ကျော်နည်း" မှ 1-Tap Bookmarklet သို့မဟုတ် Smart Paste ဖြင့် ၁၀၀% ထုတ်ယူနိုင်ပါသည်');
                window.openBypassHelperModal();
                return;
            }

            var fullOutput = (extractedTitle ? (extractedTitle + '\n\n') : '') + extractedText;
            var srcBox = document.getElementById('sourceText');
            if (srcBox) srcBox.value = fullOutput;
            lastExtractedNovelUrl = url;

            window.updateCharCount();
            window.saveWorkspaceDraft();
            window.addChapterToExtractedVault(extractedTitle || url, url, fullOutput);
            window.showToast('✓ ' + successEngineName + ' ဖြင့် စာသားဆွဲထုတ်ပြီး ၁၅၀ ခန်း သိုလှောင်ခန်းထဲ သိမ်းဆည်းပြီးပါပြီ');
        };

        // ================= CLOUDFLARE BYPASS HELPERS (PHONE + PC) =================
        function getBookmarkletScriptString() {
            return "javascript:(function(){function msg(s){var d=document.createElement('div');d.textContent=s;d.style.cssText='position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#ff7a00;color:#fff;padding:10px 18px;border-radius:12px;font:bold 14px sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.4)';document.body.appendChild(d);setTimeout(function(){d.remove();},3200);}var t=(document.querySelector('.titles h2,.titles h1,h1.chapter-title,.chapter-title,.chr-title,h2,h1')||{}).innerText||'';var c=document.querySelector('.chapter-content,#chapter-content,#chr-content,.chr-content,.chapter-c,#content,article');if(!c){msg('Chapter content not found');return;}var ps=Array.from(c.querySelectorAll('p')).map(function(p){return p.innerText.trim();}).filter(Boolean);var txt=(t?t.trim()+'\\n\\n':'')+(ps.length>=3?ps.join('\\n\\n'):c.innerText.trim());function fb(){var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();msg('Copied ('+txt.length+' chars)! NovelFlow ထဲပြန်ပြီး Paste နှိပ်ပါ');}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){msg('Copied ('+txt.length+' chars)! NovelFlow ထဲပြန်ပြီး Paste နှိပ်ပါ');}).catch(fb);}else{fb();}})();";
        }

        window.openBypassHelperModal = function() {
            var bmInp = document.getElementById('bookmarkletCodeInput');
            if (bmInp) bmInp.value = getBookmarkletScriptString();
            var proxyInp = document.getElementById('customProxyUrlInput');
            if (proxyInp) proxyInp.value = safeGetItem('nf_custom_proxy_url', '');
            var modal = document.getElementById('bypassHelperModal');
            if (modal && modal.classList.contains('hidden')) {
                window.toggleModal('bypassHelperModal');
            }
        };

        window.openCurrentUrlInBrowser = function() {
            var urlInput = document.getElementById('novelUrl');
            var url = normalizeNovelTargetUrl(urlInput ? urlInput.value : '');
            if (!url) {
                window.showToast('ဖွင့်ကြည့်ရန် wuxiaspot.com သို့မဟုတ် fanmtl.com Link ကို အရင်ထည့်ပါ');
                return;
            }
            if (urlInput) urlInput.value = url;
            window.open(url, '_blank', 'noopener,noreferrer');
            window.showToast('Browser Tab အသစ်တွင် ဖွင့်လိုက်ပါပြီ — စာသား Copy ကူးပြီး "✨ Smart Paste" ကို နှိပ်ပါ');
        };

        window.smartPasteAndCleanFromSite = async function() {
            try {
                var clipText = await navigator.clipboard.readText();
                if (!clipText || !clipText.trim()) {
                    window.showToast('Clipboard ထဲတွင် စာသားမရှိသေးပါ');
                    return;
                }
                applySmartCleanedContentToSource(clipText);
            } catch (e) {
                window.openBypassHelperModal();
                window.showToast('Clipboard ခွင့်ပြုချက်မရပါ — အကွက်ထဲတွင် ဖိနှိပ်၍ Paste ချပေးပါ');
            }
        };

        function applySmartCleanedContentToSource(rawInput) {
            var isHtml = /<html|<body|<div[\s>]|<p[\s>]|Content-Type:\s*multipart/i.test(rawInput);
            var parsed = isHtml ? cleanExtractedNovelHtml(rawInput) : stripNovelSiteBoilerplateText(rawInput);
            var fullOutput = (parsed.title ? (parsed.title + '\n\n') : '') + (parsed.text || rawInput.trim());

            var srcBox = document.getElementById('sourceText');
            if (srcBox) srcBox.value = fullOutput.trim();
            window.updateCharCount();
            window.saveWorkspaceDraft();

            var url = normalizeNovelTargetUrl(document.getElementById('novelUrl') ? document.getElementById('novelUrl').value : '');
            window.addChapterToExtractedVault(parsed.title || url || 'Smart Pasted Chapter', url, fullOutput.trim());
            window.showToast('WuxiaSpot / FanMTL မှ စာသားသီးသန့် သန့်စင်ထုတ်ယူပြီး သိမ်းဆည်းပြီးပါပြီ');
        }

        window.extractFromRawHtmlOrTextInput = function() {
            var inp = document.getElementById('rawHtmlPasteInput');
            var raw = inp ? inp.value.trim() : '';
            if (!raw) {
                window.showToast('စာသား သို့မဟုတ် HTML ကို အရင် Paste ချပေးပါ');
                return;
            }
            applySmartCleanedContentToSource(raw);
            inp.value = '';
            window.toggleModal('bypassHelperModal');
        };

        window.copyBookmarkletCode = function() {
            copyStringToClipboard(getBookmarkletScriptString(), '1-Tap Bookmarklet Code ကို Copy ကူးပြီးပါပြီ — Browser Bookmark URL တွင် ထည့်သိမ်းပါ');
        };

        window.copyCfWorkerCode = function() {
            var pre = document.getElementById('cfWorkerCodePre');
            if (pre) {
                copyStringToClipboard(pre.textContent, 'Cloudflare Worker Code ကို Copy ကူးပြီးပါပြီ');
            }
        };

        window.saveCustomProxyUrl = function() {
            var inp = document.getElementById('customProxyUrlInput');
            var val = inp ? inp.value.trim() : '';
            if (!val) {
                window.showToast('Cloudflare Worker URL ကို ထည့်သွင်းပါ');
                return;
            }
            if (!/^https:\/\//i.test(val)) {
                val = 'https://' + val.replace(/^http:\/\//i, '');
            }
            safeSetItem('nf_custom_proxy_url', val);
            if (inp) inp.value = val;
            updateCustomProxyBadge();
            window.showToast('ကိုယ်ပိုင် Cloudflare Worker Proxy URL ကို သိမ်းဆည်းပြီးပါပြီ');
        };

        window.clearCustomProxyUrl = function() {
            safeRemoveItem('nf_custom_proxy_url');
            var inp = document.getElementById('customProxyUrlInput');
            if (inp) inp.value = '';
            updateCustomProxyBadge();
            window.showToast('Custom Proxy URL ကို ဖြုတ်လိုက်ပါပြီ');
        };

        function updateCustomProxyBadge() {
            var badge = document.getElementById('customProxyStatusBadge');
            var url = safeGetItem('nf_custom_proxy_url', '').trim();
            if (!badge) return;
            if (url) badge.classList.remove('hidden');
            else badge.classList.add('hidden');
        }

        // ================= 10-SLOT GEMINI API KEY & AUTO-FAILOVER ENGINE =================
        function getConfiguredApiKeys() {
            var keys = [];
            for (var i = 1; i <= 10; i++) {
                var k = safeGetItem('nf_gemini_api_key_' + i, '').trim();
                if (!k) {
                    var inp = document.getElementById('apiKeyInput' + i);
                    if (inp && inp.value && inp.value.trim()) {
                        k = inp.value.trim();
                        safeSetItem('nf_gemini_api_key_' + i, k);
                    }
                }
                if (k) keys.push({ slot: i, key: k });
            }
            var legacy = safeGetItem('nf_gemini_api_key', '').trim();
            if (keys.length === 0 && legacy) {
                keys.push({ slot: 1, key: legacy });
                safeSetItem('nf_gemini_api_key_1', legacy);
            }
            return keys;
        }

        function updateApiKeyBadges(activeSlotNum) {
            var keys = getConfiguredApiKeys();
            var topBadge = document.getElementById('topNavKeyCountBadge');
            var activeBadge = document.getElementById('activeKeyIndicatorBadge');
            var modelName = safeGetItem('nf_gemini_model', 'gemini-2.5-pro');
            var profModelLabel = document.getElementById('profileActiveModelLabel');

            if (topBadge) topBadge.textContent = keys.length + '/10';
            if (profModelLabel) profModelLabel.textContent = modelName;
            if (activeBadge) {
                if (keys.length === 0) {
                    activeBadge.textContent = '⚠️ API Key ထည့်ရန် နှိပ်ပါ (0/10)';
                } else {
                    var slotToShow = activeSlotNum || keys[0].slot;
                    activeBadge.textContent = '🔑 Key #' + slotToShow + ' (' + modelName + ')';
                }
            }
        }

        window.loadApiSettingsIntoModal = function() {
            for (var i = 1; i <= 10; i++) {
                var inp = document.getElementById('apiKeyInput' + i);
                if (inp) inp.value = safeGetItem('nf_gemini_api_key_' + i, '');
            }
            var model = safeGetItem('nf_gemini_model', 'gemini-2.5-pro');
            var sel = document.getElementById('modelSelect');
            var customInp = document.getElementById('customModelInput');
            if (customInp) customInp.value = model;
            if (sel) {
                var exists = Array.prototype.some.call(sel.options, function(o) { return o.value === model; });
                if (exists) sel.value = model;
            }
            updateApiKeyBadges();
        };

        window.saveApiSettings = function() {
            for (var i = 1; i <= 10; i++) {
                var inp = document.getElementById('apiKeyInput' + i);
                if (inp) safeSetItem('nf_gemini_api_key_' + i, inp.value.trim());
            }
            var customInp = document.getElementById('customModelInput');
            var modelVal = (customInp && customInp.value.trim()) ? customInp.value.trim() : 'gemini-2.5-pro';
            safeSetItem('nf_gemini_model', modelVal);
            updateApiKeyBadges();
            window.toggleModal('apiModal');
            window.showToast('API Keys နှင့် Model (' + modelVal + ') ကို သိမ်းဆည်းပြီးပါပြီ');
        };

        window.clearAllApiKeyInputs = function() {
            for (var i = 1; i <= 10; i++) {
                var inp = document.getElementById('apiKeyInput' + i);
                var st = document.getElementById('keySlotStatus_' + i);
                if (inp) inp.value = '';
                if (st) st.textContent = '';
                safeRemoveItem('nf_gemini_api_key_' + i);
            }
            safeRemoveItem('nf_gemini_api_key');
            updateApiKeyBadges();
            window.showToast('API Key အားလုံးကို ရှင်းလင်းလိုက်ပါပြီ');
        };

        window.testSingleApiKeySlot = async function(slotNum) {
            var inp = document.getElementById('apiKeyInput' + slotNum);
            var st = document.getElementById('keySlotStatus_' + slotNum);
            var key = inp ? inp.value.trim() : '';
            if (!key) {
                if (st) { st.textContent = 'ဗလာ'; st.className = 'text-[11px] font-bold w-10 text-center shrink-0 text-slate-400'; }
                window.showToast('Key ' + slotNum + ' အကွက်ထဲတွင် API Key အရင်ထည့်ပါ');
                return;
            }
            if (st) { st.textContent = '...'; st.className = 'text-[11px] font-bold w-10 text-center shrink-0 text-amber-400'; }
            try {
                var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key));
                if (res.ok) {
                    if (st) { st.textContent = '✓ OK'; st.className = 'text-[11px] font-bold w-10 text-center shrink-0 text-emerald-400'; }
                    safeSetItem('nf_gemini_api_key_' + slotNum, key);
                    updateApiKeyBadges(slotNum);
                    window.showToast('Key #' + slotNum + ' အောင်မြင်စွာ ချိတ်ဆက်နိုင်ပါသည်');
                } else {
                    if (st) { st.textContent = '✕ Err'; st.className = 'text-[11px] font-bold w-10 text-center shrink-0 text-rose-400'; }
                    window.showToast('Key #' + slotNum + ' မမှန်ကန်ပါ (သို့) Quota ပြည့်နေပါသည်');
                }
            } catch (e) {
                if (st) { st.textContent = '✕ Net'; st.className = 'text-[11px] font-bold w-10 text-center shrink-0 text-rose-400'; }
                window.showToast('အင်တာနက် ချိတ်ဆက်မှု စစ်ဆေးပါ');
            }
        };

        window.fetchAvailableModels = async function(silent) {
            var keys = getConfiguredApiKeys();
            if (keys.length === 0) {
                if (!silent) window.showToast('Model စာရင်းဆွဲရန် API Key အနည်းဆုံး ၁ ခု ထည့်ပါ');
                return;
            }
            try {
                var res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(keys[0].key));
                var data = await res.json();
                if (data && Array.isArray(data.models)) {
                    var sel = document.getElementById('modelSelect');
                    if (sel) {
                        var currentVal = document.getElementById('customModelInput').value || 'gemini-2.5-pro';
                        sel.innerHTML = '';
                        data.models.forEach(function(m) {
                            if (m.supportedGenerationMethods && m.supportedGenerationMethods.indexOf('generateContent') !== -1) {
                                var shortName = m.name.replace(/^models\//, '');
                                var opt = document.createElement('option');
                                opt.value = shortName;
                                opt.textContent = shortName;
                                sel.appendChild(opt);
                            }
                        });
                        sel.value = currentVal;
                    }
                    if (!silent) window.showToast('Gemini Model စာရင်းအသစ်များ ရယူပြီးပါပြီ');
                }
            } catch (e) {
                if (!silent) window.showToast('Model စာရင်းဆွဲရာတွင် အဆင်မပြေပါ');
            }
        };

        var geminiKeyRoundRobinIndex = 0;

        function sleepAbortable(ms, abortSignal) {
            return new Promise(function(resolve, reject) {
                if (abortSignal && abortSignal.aborted) {
                    var abErr = new Error('ဘာသာပြန်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ');
                    abErr.name = 'AbortError';
                    reject(abErr);
                    return;
                }
                var tid = setTimeout(function() {
                    if (abortSignal) abortSignal.removeEventListener('abort', onAbort);
                    resolve();
                }, ms);
                function onAbort() {
                    clearTimeout(tid);
                    var abErr2 = new Error('ဘာသာပြန်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ');
                    abErr2.name = 'AbortError';
                    reject(abErr2);
                }
                if (abortSignal) abortSignal.addEventListener('abort', onAbort, { once: true });
            });
        }

        async function fetchWithRequestTimeout(url, options, timeoutMs, externalSignal) {
            var reqController = new AbortController();
            var timedOut = false;
            var timer = setTimeout(function() {
                timedOut = true;
                reqController.abort();
            }, timeoutMs || 55000);
            var onExternalAbort = function() {
                reqController.abort();
            };
            if (externalSignal) {
                if (externalSignal.aborted) {
                    clearTimeout(timer);
                    var abErr = new Error('ဘာသာပြန်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ');
                    abErr.name = 'AbortError';
                    throw abErr;
                }
                externalSignal.addEventListener('abort', onExternalAbort, { once: true });
            }
            try {
                var fetchOpts = Object.assign({}, options || {}, { signal: reqController.signal });
                return await fetch(url, fetchOpts);
            } catch (err) {
                if (timedOut && (!externalSignal || !externalSignal.aborted)) {
                    throw new Error('API တုံ့ပြန်မှု ကြာမြင့်လွန်းနေပါသည် (Timeout)');
                }
                throw err;
            } finally {
                clearTimeout(timer);
                if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
            }
        }

        async function callGeminiWithFailover(promptText, systemInstructionText, abortSignal, onStreamChunk) {
            var keys = getConfiguredApiKeys();
            if (keys.length === 0) {
                window.toggleModal('apiModal');
                throw new Error('Gemini API Key မထည့်ရသေးပါ။ API Keys ခလုတ်ကိုနှိပ်၍ ထည့်သွင်းပါ။');
            }

            var selectedModel = safeGetItem('nf_gemini_model', 'gemini-2.5-pro').trim() || 'gemini-2.5-pro';
            var modelChain = [selectedModel];
            var fallbackModels = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
            fallbackModels.forEach(function(fm) {
                if (modelChain.indexOf(fm) === -1) modelChain.push(fm);
            });

            var xianxiaSafetySettings = [
                { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
                { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' }
            ];

            var wantStream = typeof onStreamChunk === 'function';
            var lastErrorMsg = '';
            var startKeyOffset = geminiKeyRoundRobinIndex % keys.length;

            for (var attemptPass = 0; attemptPass < 2; attemptPass++) {
                var sawRateLimitOrBusy = false;

                for (var mIdx = 0; mIdx < modelChain.length; mIdx++) {
                    var model = modelChain[mIdx];
                    var allKeysReturned404 = true;

                    for (var kStep = 0; kStep < keys.length; kStep++) {
                        if (abortSignal && abortSignal.aborted) {
                            var userAbortErr = new Error('ဘာသာပြန်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ');
                            userAbortErr.name = 'AbortError';
                            throw userAbortErr;
                        }
                        var keyIdx = (startKeyOffset + kStep) % keys.length;
                        var slotObj = keys[keyIdx];
                        updateApiKeyBadges(slotObj.slot);
                        setStatusBar(true, 'Key #' + slotObj.slot + ' (' + model + ')' + (attemptPass > 0 ? ' [ပြန်စမ်း]' : '') + (wantStream ? ' — Streaming ဘာသာပြန်နေပါသည်...' : ' ဖြင့် လုပ်ဆောင်နေပါသည်...'), true);

                        try {
                            var isNextGenModel = /gemini-(3|4)/i.test(model);
                            var buildPayload = function(minimalConfig) {
                                var genCfg = minimalConfig
                                    ? { maxOutputTokens: 65536 }
                                    : (isNextGenModel
                                        ? { maxOutputTokens: 65536 }
                                        : { temperature: 0.78, topP: 0.95, maxOutputTokens: 65536 });
                                var p = {
                                    contents: [{ role: 'user', parts: [{ text: promptText }] }],
                                    generationConfig: genCfg,
                                    safetySettings: xianxiaSafetySettings
                                };
                                if (systemInstructionText) {
                                    p.systemInstruction = {
                                        parts: [{ text: systemInstructionText }]
                                    };
                                }
                                return p;
                            };

                            var endpointBase = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model);
                            var endpoint = wantStream
                                ? (endpointBase + ':streamGenerateContent?alt=sse&key=' + encodeURIComponent(slotObj.key))
                                : (endpointBase + ':generateContent?key=' + encodeURIComponent(slotObj.key));

                            var response = await fetchWithRequestTimeout(endpoint, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(buildPayload(false))
                            }, wantStream ? 90000 : 55000, abortSignal);

                            if (response.status === 400) {
                                response = await fetchWithRequestTimeout(endpoint, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(buildPayload(true))
                                }, wantStream ? 90000 : 55000, abortSignal);
                            }

                            if (!response.ok) {
                                var errBody = null;
                                try { errBody = await response.json(); } catch (e) {}
                                if (response.status !== 404) allKeysReturned404 = false;
                                if (response.status === 429 || response.status === 503 || response.status === 500) {
                                    sawRateLimitOrBusy = true;
                                }
                                lastErrorMsg = (errBody && errBody.error && errBody.error.message) ? errBody.error.message : ('HTTP ' + response.status);
                                continue;
                            }

                            allKeysReturned404 = false;

                            // SSE Streaming reader path
                            if (wantStream && response.body && typeof response.body.getReader === 'function') {
                                var reader = response.body.getReader();
                                var decoder = new TextDecoder('utf-8');
                                var buffer = '';
                                var accumulated = '';

                                while (true) {
                                    var chunkRes = await reader.read();
                                    if (chunkRes.done) break;
                                    buffer += decoder.decode(chunkRes.value, { stream: true });
                                    var lines = buffer.split(/\r?\n/);
                                    buffer = lines.pop() || '';

                                    for (var l = 0; l < lines.length; l++) {
                                        var ln = lines[l].trim();
                                        if (!ln || ln.indexOf('data:') !== 0) continue;
                                        var jsonStr = ln.slice(5).trim();
                                        if (!jsonStr || jsonStr === '[DONE]') continue;
                                        try {
                                            var obj = JSON.parse(jsonStr);
                                            if (obj && obj.promptFeedback && obj.promptFeedback.blockReason) {
                                                lastErrorMsg = 'Safety Block: ' + obj.promptFeedback.blockReason;
                                                continue;
                                            }
                                            var cParts = obj && obj.candidates && obj.candidates[0] && obj.candidates[0].content && obj.candidates[0].content.parts
                                                ? obj.candidates[0].content.parts
                                                : [];
                                            var deltaText = cParts
                                                .filter(function(p) { return !p.thought && typeof p.text === 'string'; })
                                                .map(function(p) { return p.text; })
                                                .join('');
                                            if (deltaText) {
                                                accumulated += deltaText;
                                                onStreamChunk(accumulated);
                                            }
                                        } catch (parseErr) {}
                                    }
                                }

                                // Process any trailing buffered SSE line
                                if (buffer.trim().indexOf('data:') === 0) {
                                    try {
                                        var tailObj = JSON.parse(buffer.trim().slice(5).trim());
                                        var tParts = tailObj && tailObj.candidates && tailObj.candidates[0] && tailObj.candidates[0].content && tailObj.candidates[0].content.parts
                                            ? tailObj.candidates[0].content.parts
                                            : [];
                                        var tailDelta = tParts
                                            .filter(function(p) { return !p.thought && typeof p.text === 'string'; })
                                            .map(function(p) { return p.text; })
                                            .join('');
                                        if (tailDelta) {
                                            accumulated += tailDelta;
                                            onStreamChunk(accumulated);
                                        }
                                    } catch (e) {}
                                }

                                if (accumulated.trim()) {
                                    geminiKeyRoundRobinIndex = (keyIdx + 1) % keys.length;
                                    return accumulated.trim();
                                }
                                lastErrorMsg = 'AI ထံမှ စာသားပြန်မလာပါ';
                                continue;
                            }

                            // Standard non-streaming JSON fallback path
                            var data = await response.json();
                            if (data && data.promptFeedback && data.promptFeedback.blockReason) {
                                lastErrorMsg = 'Safety Block: ' + data.promptFeedback.blockReason;
                                continue;
                            }

                            var cand = data && data.candidates && data.candidates[0];
                            var parts = cand && cand.content && cand.content.parts ? cand.content.parts : [];
                            var candidateText = parts
                                .filter(function(p) { return !p.thought && typeof p.text === 'string'; })
                                .map(function(p) { return p.text; })
                                .join('');

                            if (candidateText.trim()) {
                                geminiKeyRoundRobinIndex = (keyIdx + 1) % keys.length;
                                if (wantStream) onStreamChunk(candidateText.trim());
                                return candidateText.trim();
                            }
                            lastErrorMsg = cand && cand.finishReason ? ('AI Finish: ' + cand.finishReason) : 'AI ထံမှ စာသားပြန်မလာပါ';
                        } catch (err) {
                            allKeysReturned404 = false;
                            if (err && err.name === 'AbortError' && abortSignal && abortSignal.aborted) {
                                throw new Error('ဘာသာပြန်ခြင်းကို ရပ်တန့်လိုက်ပါပြီ');
                            }
                            lastErrorMsg = (err && err.message) ? err.message : 'Network Error';
                        }
                    }

                    if (mIdx === 0 && allKeysReturned404) {
                        continue;
                    }
                }

                if (attemptPass === 0 && sawRateLimitOrBusy) {
                    setStatusBar(true, '⏳ API Rate Limit ပြည့်နေသဖြင့် 5 စက္ကန့်စောင့်ပြီး အလိုအလျောက် ပြန်ရှာနေပါသည်...', true);
                    await sleepAbortable(5000, abortSignal);
                    startKeyOffset = (startKeyOffset + 1) % keys.length;
                    continue;
                }
                break;
            }

            throw new Error('Gemini Pro API ချိတ်ဆက်မှု အဆင်မပြေပါ: ' + lastErrorMsg);
        }

        // ================= LITERARY TRANSLATION, POLISH & AI GLOSSARY EXTRACTOR =================
        function getPreviousChapterReferenceContext() {
            var chk = document.getElementById('usePrevContextCheckbox');
            if (chk && !chk.checked) return '';
            var novels = getLibraryNovels();
            if (!novels || novels.length === 0) return '';
            var latestNovel = novels[0];
            if (!latestNovel || !latestNovel.chapters || latestNovel.chapters.length === 0) return '';
            var latestCh = latestNovel.chapters[0];
            if (!latestCh || !latestCh.content) return '';
            var tail = latestCh.content.slice(-700).trim();
            return 'Previous Chapter Ending Context (Maintain consistent character pronouns, tone, and continuity):\n' + tail;
        }

        window.translateNovelStream = async function() {
            var srcBox = document.getElementById('sourceText');
            var outBox = document.getElementById('translatedText');
            var sourceText = srcBox ? srcBox.value.trim() : '';

            if (!sourceText) {
                window.showToast('ဘာသာပြန်ရန် မူရင်းဝတ္ထုစာသား (Source) အကွက်ထဲတွင် စာသားထည့်ပါ');
                return;
            }

            if (activeTranslationAbortController) {
                activeTranslationAbortController.abort();
            }
            activeTranslationAbortController = new AbortController();

            if (outBox) {
                outBox.value = '';
            }
            window.updateCharCount();
            window.saveWorkspaceDraft();

            var btn = document.getElementById('translateBtn');
            if (btn) btn.disabled = true;

            var glossaryInstructions = getCombinedGlossaryForAI();
            var prevContext = getPreviousChapterReferenceContext();

            var systemPrompt = [
                'You are a veteran, top-ranked Burmese web-novel translator for Wunzinn (ဝန်ဇင်း) and MM Xianxia, renowned for translating Xianxia, Xuanhuan, Wuxia, and Urban System novels into gripping, human-written Burmese fiction.',
                'Your absolute #1 goal: Write like a real Burmese novelist — NEVER like a robot, Google Translate, or literal machine translation (စက်ရုပ်ဆန်ဆန် ဘာသာပြန်ခြင်း လုံးဝရှောင်ကြဉ်ပါ).',
                '',
                '=== CORE WUNZINN & MM XIANXIA LITERARY STYLE RULES ===',
                '1. REWRITE BY MEANING, NOT WORD-FOR-WORD: Absorb the emotion, scene, pacing, and subtext of each sentence, then express it in fluent, vivid, natural Burmese novel prose (ဝတ္ထုရေးဟန်). Fix awkward English MTL grammar automatically.',
                '2. STRICTLY SEPARATE NARRATION vs. DIALOGUE:',
                '   - Narration (ဇာတ်ကြောင်းပြော): Use rich literary Burmese (စာပေဟန်) with varied, rhythmic sentence endings (e.g., ...လိုက်သည်၊ ...တော့သည်၊ ...နေလေ၏၊ ...သွားချေပြီ၊ ...မိသည်၊ ...လိုက်မိ၏၊ ...ပေသည်). NEVER end every sentence repetitively with "...ခဲ့သည်" or "...ဖြစ်သည်".',
                '   - Dialogue ("..." စကားပြောခန်း): Use 100% natural, lively spoken Burmese (စကားပြောဟန် — တယ်/ဘူး/မယ်/လား/ကွ/ကွာ/ဟေ့/ဗျ/ရှင်/ပေါ့/လေ/စမ်းပါ/တဲ့လား). NEVER use stiff literary endings (သည်/၏/မည်) inside everyday spoken dialogue unless an ancient immortal or emperor is speaking formally.',
                '3. ELIMINATE ROBOTIC TRANSLATIONESE:',
                '   - Drop repetitive pronouns (သူသည်၊ သူမသည်၊ ၎င်းသည်၊ ထိုအရာသည်) whenever the subject is already clear in Burmese.',
                '   - Avoid stiff literal calques like "...ကို ပြုလုပ်ခဲ့သည်", "...ဖြစ်ကြောင်း တွေ့ရှိခဲ့သည်", or unnatural passive voice. Use strong, vivid Burmese verbs and idioms instead.',
                '   - Match character hierarchy, age, and hostility with authentic Burmese pronouns (ငါ/မင်း/ကောင်လေး/အစ်ကိုကြီး/စီနီယာ/ဂျူနီယာ/သခင်လေး/ဒီသခင်/ခင်ဗျား/ကျွန်တော်/ကျွန်မ).',
                '4. AUTHENTIC XIANXIA / WUXIA FLAVOR:',
                '   - Translate cultivation, martial arts, and battle scenes with visceral impact and MM Xianxia phrasing (e.g., "Courting death!" -> "သေချင်နေပြီလား!" / "သေတွင်းတူးနေတာပဲ!", "Hmph!" -> "ဟွန့်!", "You dare?" -> "မင်း ရဲလှချည်လား!", "Frog in a well" -> "ရေတွင်းထဲက ဖားသူငယ်").',
                '   - Keep System notifications (e.g., [Ding! ...]) crisp and punchy like [ဒင်! ...] or [စနစ်အသိပေးချက်...].',
                '5. COMPLETE & CLEAN OUTPUT:',
                '   - Translate EVERY single sentence and paragraph faithfully — NEVER summarize, skip, or omit plot details.',
                '   - Use proper Burmese punctuation (၊ and ။) and clean paragraph spacing suitable for mobile reading.',
                '   - Strictly obey every glossary term, character name, realm name, and pronoun/tone rule provided below.',
                '   - MANDATORY ROOT-WORD & COMPOUND TERM RULE: Whenever a root word or short term is defined in the Glossary (e.g., "Wu = သိုင်း", "Qi = ချီ", "Lin = လင်"), ANY compound phrase, sect, skill, title, or realm in the text containing that word (case-insensitive, e.g., Wu Pavilion, Wu Emperor, Wu Dao, Ancient Wu) MUST translate that word using the EXACT defined Myanmar word ("သိုင်း" -> သိုင်းမဏ္ဍပ်, သိုင်းဧကရာဇ်, သိုင်းလမ်းစဉ်). NEVER substitute a different transliteration.',
                '   - Output ONLY the translated Burmese chapter title and story text. Do NOT add translator notes, explanations, or markdown code blocks.',
                glossaryInstructions ? ('\n=== GLOSSARY & STYLE RULES (MUST FOLLOW STRICTLY) ===\n' + glossaryInstructions) : '',
                prevContext ? ('\n=== PREVIOUS CHAPTER CONTINUITY REFERENCE ===\n' + prevContext) : ''
            ].join('\n');

            try {
                var translated = await callGeminiWithFailover(
                    'အောက်ပါ ဝတ္ထုအခန်းကို Wunzinn နှင့် MM Xianxia မှ ဝါရင့်ဘာသာပြန်ဆရာကြီးတစ်ဦး ကိုယ်တိုင်ရေးသားထားသကဲ့သို့ စက်ရုပ်မဆန်ဘဲ သဘာဝကျကျ၊ စီးဆင်းမှုအားကောင်းကောင်း၊ ဝတ္ထုဟန်အပြည့်ဖြင့် ဘာသာပြန်ပေးပါ:\n\n' + sourceText,
                    systemPrompt,
                    activeTranslationAbortController.signal,
                    function(partialText) {
                        if (outBox) {
                            outBox.value = partialText;
                            outBox.scrollTop = outBox.scrollHeight;
                        }
                        window.updateCharCount();
                    }
                );
                if (outBox) outBox.value = translated;
                window.updateCharCount();
                window.saveWorkspaceDraft();
                window.showToast('Wunzinn & MM Xianxia ဟန်ဖြင့် ဘာသာပြန်ပြီးပါပြီ');
            } catch (err) {
                window.showToast(err.message || 'ဘာသာပြန်ရာတွင် အမှားဖြစ်ပွားပါသည်');
            } finally {
                if (btn) btn.disabled = false;
                activeTranslationAbortController = null;
                setStatusBar(false);
            }
        };

        window.polishTranslatedTextWithAI = async function() {
            var outBox = document.getElementById('translatedText');
            var currentText = outBox ? outBox.value.trim() : '';
            if (!currentText) {
                window.showToast('ပြန်ချောရန် ဘာသာပြန်ပြီးသား စာသား မရှိသေးပါ');
                return;
            }

            if (activeTranslationAbortController) activeTranslationAbortController.abort();
            activeTranslationAbortController = new AbortController();

            var glossaryInstructions = getCombinedGlossaryForAI();
            var sysPrompt = [
                'You are a senior Burmese literary editor at Wunzinn (ဝန်ဇင်း) and MM Xianxia.',
                'Rewrite and elevate the following Burmese novel chapter to completely remove any robotic, stiff, or literal machine-translation feel (စက်ရုပ်ဆန်သော အရေးအသားများကို လုံးဝဖယ်ရှားပါ).',
                '- Make narration flow smoothly in vivid Burmese novel prose (ဝတ္ထုရေးဟန်) with varied endings and drop redundant pronouns (သူသည်/၎င်းသည်).',
                '- Make all spoken dialogues ("...") sound 100% natural, emotional, and authentic in spoken Burmese (စကားပြောဟန် — တယ်/ဘူး/မယ်/လား/ကွ/ဟေ့/ဗျ/ရှင်).',
                '- Preserve 100% of plot details and strictly obey all glossary names/terms below, including root-word inheritance (if Glossary defines "Wu = သိုင်း", every compound term containing Wu must use "သိုင်း"). Output ONLY the polished Burmese chapter text.',
                glossaryInstructions ? ('\n=== GLOSSARY ===\n' + glossaryInstructions) : ''
            ].join('\n');

            try {
                var polished = await callGeminiWithFailover(
                    'အောက်ပါ မြန်မာဘာသာပြန်ဝတ္ထုကို စက်ရုပ်ဆန်သော စကားလုံးများဖယ်ရှားပြီး Wunzinn / MM Xianxia ဝတ္ထုဆရာကြီးများ၏ လက်ရာအတိုင်း ပိုမိုချောမွေ့လှပအောင် ပြန်လည်ပြင်ဆင်ပေးပါ (အကြောင်းအရာ တစ်ခုမှ မချန်ပါနှင့်):\n\n' + currentText,
                    sysPrompt,
                    activeTranslationAbortController.signal,
                    function(partialText) {
                        if (outBox) {
                            outBox.value = partialText;
                            outBox.scrollTop = outBox.scrollHeight;
                        }
                        window.updateCharCount();
                    }
                );
                outBox.value = polished;
                window.updateCharCount();
                window.saveWorkspaceDraft();
                window.showToast('မြန်မာဝတ္ထုအရေးအသား ပိုမိုချောမွေ့လှပအောင် ပြန်ချောပြီးပါပြီ');
            } catch (err) {
                window.showToast(err.message || 'စာသားချောရာတွင် အဆင်မပြေပါ');
            } finally {
                activeTranslationAbortController = null;
                setStatusBar(false);
            }
        };

        // ================= IGNORE LIST & GLOSSARY REVIEW MODAL ENGINE =================
        var cachedGlossaryIgnoreList = null;
        var pendingReviewedTerms = [];

        function getGlossaryIgnoreList() {
            if (cachedGlossaryIgnoreList) return cachedGlossaryIgnoreList;
            var raw = safeGetItem('nf_glossary_ignore_list', '[]');
            try {
                var arr = JSON.parse(raw);
                cachedGlossaryIgnoreList = Array.isArray(arr) ? arr : [];
            } catch (e) {
                cachedGlossaryIgnoreList = [];
            }
            return cachedGlossaryIgnoreList;
        }

        function persistGlossaryIgnoreList(list) {
            var seen = {};
            var clean = [];
            (list || []).forEach(function(w) {
                var trimmed = String(w || '').trim();
                var key = normalizeGlossaryLookupKey(trimmed);
                if (trimmed && key && !seen[key]) {
                    seen[key] = true;
                    clean.push(trimmed);
                }
            });
            cachedGlossaryIgnoreList = clean;
            safeSetItem('nf_glossary_ignore_list', JSON.stringify(clean));
            idbSaveKey('nf_glossary_ignore_list', clean);
            window.renderIgnoreListUI();
        }

        function isWordInIgnoreList(word) {
            var key = normalizeGlossaryLookupKey(word);
            if (!key) return false;
            var list = getGlossaryIgnoreList();
            for (var i = 0; i < list.length; i++) {
                if (normalizeGlossaryLookupKey(list[i]) === key) return true;
            }
            return false;
        }

        function isVariantOfExistingTerm(candidateSource, existingKeysList) {
            var cleanCand = normalizeGlossaryLookupKey(String(candidateSource || '').replace(/'s\b|’s\b/gi, ''));
            if (!cleanCand) return true;
            var strippedTitleCand = cleanCand.replace(/^(young master|senior brother|junior brother|senior sister|junior sister|elder|master|lord|lady|king|emperor|patriarch|sect master|grandmaster|sir|mr|mrs|miss)\s+/i, '').trim();
            for (var i = 0; i < existingKeysList.length; i++) {
                var ex = existingKeysList[i];
                if (!ex) continue;
                if (cleanCand === ex || strippedTitleCand === ex) return true;
            }
            return false;
        }

        window.toggleIgnoreListPanel = function() {
            var box = document.getElementById('ignoreListManagerBox');
            var btn = document.getElementById('toggleIgnoreListBtn');
            if (!box) return;
            if (box.classList.contains('hidden')) {
                box.classList.remove('hidden');
                box.classList.add('flex');
                if (btn) btn.textContent = '▴ ပိတ်ရန်';
                window.renderIgnoreListUI();
            } else {
                box.classList.add('hidden');
                box.classList.remove('flex');
                if (btn) btn.textContent = '▾ Ignore List ကြည့်/ပြင်ရန်';
            }
        };

        window.addWordToIgnoreListFromInput = function() {
            var inp = document.getElementById('newIgnoreWordInput');
            var raw = inp ? inp.value.trim() : '';
            if (!raw) return;
            var parts = raw.split(/[,\n]+/).map(function(x) { return x.trim(); }).filter(Boolean);
            var list = getGlossaryIgnoreList().concat(parts);
            persistGlossaryIgnoreList(list);
            if (inp) inp.value = '';
            window.showToast('Ignore List ထဲသို့ ထည့်သွင်းပြီးပါပြီ (နောက်အခန်းများတွင် ထပ်မပြတော့ပါ)');
        };

        window.removeWordFromIgnoreList = function(idx) {
            var list = getGlossaryIgnoreList().slice();
            list.splice(idx, 1);
            persistGlossaryIgnoreList(list);
        };

        window.clearAllIgnoreList = function() {
            var list = getGlossaryIgnoreList();
            if (list.length === 0) return;
            window.askConfirmModal('Ignore List ထဲရှိ စာလုံး (' + list.length + ') ခုလုံးကို ရှင်းလင်းရန် သေချာပါသလား?', function() {
                persistGlossaryIgnoreList([]);
                window.showToast('Ignore List ကို ရှင်းလင်းပြီးပါပြီ');
            });
        };

        window.renderIgnoreListUI = function() {
            var list = getGlossaryIgnoreList();
            var badge = document.getElementById('ignoreListCountBadge');
            var container = document.getElementById('ignoreListChipsContainer');
            if (badge) badge.textContent = '🚫 Ignore List (ထပ်မရှာစေလိုသော စာလုံးများ): ' + list.length + ' ခု';
            if (!container) return;
            if (list.length === 0) {
                container.innerHTML = '<span class="text-[11px] text-slate-400">ပိတ်ထားသော စာလုံး မရှိသေးပါ</span>';
                return;
            }
            container.innerHTML = list.map(function(word, idx) {
                return '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-200 text-[11px]">' +
                    '<span>' + escapeHtml(word) + '</span>' +
                    '<button type="button" onclick="window.removeWordFromIgnoreList(' + idx + ')" style="background:transparent;border:none;color:#fda4af;" class="font-bold px-0.5">×</button>' +
                '</span>';
            }).join('');
        };

        window.renderGlossaryReviewList = function() {
            var container = document.getElementById('glossaryReviewListContainer');
            if (!container) return;

            if (pendingReviewedTerms.length === 0) {
                container.innerHTML = '<div class="p-6 text-center text-xs text-slate-400">ထည့်သွင်းရန် ဝေါဟာရ မကျန်ရှိတော့ပါ</div>';
                window.updateReviewSelectedCount();
                return;
            }

            var cats = ['ဇာတ်ကောင်', 'ကျင့်စဉ်', 'သိုင်းကွက်/လက်နက်', 'နေရာ/ဂိုဏ်း', 'အခြား'];
            container.innerHTML = pendingReviewedTerms.map(function(item, idx) {
                var catOptions = cats.map(function(c) {
                    return '<option value="' + c + '"' + (item.category === c ? ' selected' : '') + '>' + c + '</option>';
                }).join('');

                return '<div class="p-2.5 rounded-xl bg-slate-900/95 border ' + (item.checked ? 'border-purple-500/45' : 'border-slate-800 opacity-60') + ' flex flex-col gap-2">' +
                    '<div class="flex flex-wrap items-center gap-1.5">' +
                        '<input type="checkbox" ' + (item.checked ? 'checked' : '') + ' onchange="window.toggleSingleReviewTerm(' + idx + ', this.checked)" class="accent-purple-500 w-4 h-4 shrink-0 cursor-pointer">' +
                        '<select onchange="window.updateReviewTermField(' + idx + ', \'category\', this.value)" class="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-amber-300 font-semibold shrink-0">' + catOptions + '</select>' +
                        '<input type="text" value="' + escapeHtml(item.source) + '" oninput="window.updateReviewTermField(' + idx + ', \'source\', this.value)" class="flex-1 min-w-[110px] px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-semibold" placeholder="မူရင်း">' +
                        '<input type="text" value="' + escapeHtml(item.target) + '" oninput="window.updateReviewTermField(' + idx + ', \'target\', this.value)" class="flex-1 min-w-[110px] px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs text-emerald-300 font-novel" placeholder="မြန်မာပြန်">' +
                        '<button type="button" onclick="window.ignoreReviewedTerm(' + idx + ')" style="background: rgba(244,63,94,0.18); border: 1px solid rgba(244,63,94,0.4); color: #fda4af;" class="px-2 py-1 rounded-lg text-[11px] font-semibold shrink-0" title="ဤစာလုံးကို Ignore List ထဲထည့်၍ နောက်အခန်းများတွင် ထပ်မပြအောင် ပိတ်မည်">🚫 မပြနဲ့</button>' +
                    '</div>' +
                    (item.rootRule ? (
                        item.target.indexOf(item.rootRule.target) !== -1
                            ? '<div class="text-[10px] text-emerald-400 pl-6">✓ Note ဥပဒေ ကိုက်ညီသည်: ' + escapeHtml(item.rootRule.source) + ' = ' + escapeHtml(item.rootRule.target) + '</div>'
                            : '<div class="text-[10px] text-amber-300 pl-6">⚠ Note ထဲတွင် "' + escapeHtml(item.rootRule.source) + ' = ' + escapeHtml(item.rootRule.target) + '" ဟု သတ်မှတ်ထားပါသည် (လိုအပ်ပါက အပေါ်အကွက်တွင် ပြင်ဆင်နိုင်သည်)</div>'
                    ) : '') +
                '</div>';
            }).join('');

            window.updateReviewSelectedCount();
        };

        window.updateReviewSelectedCount = function() {
            var count = pendingReviewedTerms.filter(function(x) { return x.checked; }).length;
            var el = document.getElementById('reviewModalSelectedCount');
            var btn = document.getElementById('confirmAddReviewedTermsBtn');
            if (el) el.textContent = 'ရွေးထားသည်: ' + count + ' / ' + pendingReviewedTerms.length + ' ခု';
            if (btn) {
                btn.textContent = '✓ ရွေးထားသည်များကို Note ထဲထည့်မည် (' + count + ' ခု)';
                btn.disabled = count === 0;
            }
        };

        window.toggleSingleReviewTerm = function(idx, isChecked) {
            if (pendingReviewedTerms[idx]) {
                pendingReviewedTerms[idx].checked = Boolean(isChecked);
                window.renderGlossaryReviewList();
            }
        };

        window.toggleAllReviewTerms = function(checkedState) {
            pendingReviewedTerms.forEach(function(item) { item.checked = Boolean(checkedState); });
            window.renderGlossaryReviewList();
        };

        window.updateReviewTermField = function(idx, field, val) {
            if (pendingReviewedTerms[idx]) {
                pendingReviewedTerms[idx][field] = val;
            }
        };

        window.ignoreReviewedTerm = function(idx) {
            var item = pendingReviewedTerms[idx];
            if (!item) return;
            var list = getGlossaryIgnoreList().slice();
            list.push(item.source);
            persistGlossaryIgnoreList(list);
            pendingReviewedTerms.splice(idx, 1);
            window.renderGlossaryReviewList();
            window.showToast('"' + item.source + '" ကို Ignore List ထဲထည့်ပြီး နောက်ထပ်မပြအောင် ပိတ်လိုက်ပါပြီ');
        };

        window.confirmAddReviewedGlossaryTerms = function() {
            var selected = pendingReviewedTerms.filter(function(item) {
                return item.checked && String(item.source || '').trim() && String(item.target || '').trim();
            });
            if (selected.length === 0) {
                window.showToast('Note ထဲထည့်ရန် အနည်းဆုံး ၁ ခု ရွေးချယ်ပါ');
                return;
            }
            var newlyAddedLines = selected.map(function(item) {
                return '[' + item.category + '] ' + item.source.trim() + ' = ' + item.target.trim();
            });

            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var area = document.getElementById('userNotesInput');
            var currentVal = (area ? area.value : (prof.notes || '')).trim();
            var updatedNotes = currentVal ? (currentVal + '\n' + newlyAddedLines.join('\n')) : newlyAddedLines.join('\n');
            prof.notes = updatedNotes;
            if (area) area.value = updatedNotes;
            lastRecordedNoteValue = updatedNotes;

            var archivedTriggered = window.checkAndAutoArchive500(true);
            persistNoteProfilesStore();
            syncSqlDump();

            pendingReviewedTerms = [];
            var revModClose = document.getElementById('glossaryReviewModal');
            if (revModClose && !revModClose.classList.contains('hidden')) {
                window.toggleModal('glossaryReviewModal');
            }
            if (archivedTriggered) {
                window.showToast('ဝေါဟာရအသစ် (' + newlyAddedLines.length + ') ခု ထည့်ပြီး ၅၀၀ ပြည့်သွားသဖြင့် Archive ထဲသို့ အော်တိုသိမ်းဆည်းပြီးပါပြီ');
            } else {
                window.showToast('ရွေးချယ်ထားသော ဝေါဟာရ (' + newlyAddedLines.length + ') ခုကို Note ထဲသို့ ထည့်သွင်းပြီးပါပြီ');
            }
        };

        window.extractGlossaryTermsWithAI = async function() {
            var srcBox = document.getElementById('sourceText');
            var sourceText = srcBox ? srcBox.value.trim() : '';
            if (!sourceText) {
                window.showToast('ဝေါဟာရရှာရန် မူရင်းစာသား (Source) အကွက်ထဲတွင် စာသားအရင်ထည့်ပါ');
                return;
            }

            ['notesModal', 'batchGlossaryModal', 'glossaryReviewModal'].forEach(function(mid) {
                var mEl = document.getElementById(mid);
                if (mEl && !mEl.classList.contains('hidden')) window.toggleModal(mid);
            });
            var singleBtnIds = ['aiTermSearchBtn', 'aiTermBatchPickerBtn'];
            singleBtnIds.forEach(function(id) {
                var b = document.getElementById(id);
                if (b) b.disabled = true;
            });

            if (activeTranslationAbortController) activeTranslationAbortController.abort();
            var localController = new AbortController();
            activeTranslationAbortController = localController;
            setStatusBar(true, '🔍 AI ဖြင့် ဝေါဟာရအသစ်များ ရှာဖွေနေပါသည်...', true);

            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var existingAllText = getProfileCombinedText(prof) + '\n' + getProfileCombinedText(noteProfilesStore.global);
            var existingEntries = parseAllNoteEntries(existingAllText);
            var existingMap = {};
            var existingKeysList = [];
            var activeRootRules = [];
            var userCustomRoots = getCustomRootRules();
            userCustomRoots.forEach(function(r) {
                if (r && r.source && r.target) {
                    activeRootRules.push({
                        source: r.source.trim(),
                        sourceLower: r.source.trim().toLowerCase(),
                        target: r.target.trim(),
                        isCustom: true
                    });
                }
            });
            var srcLower = sourceText.toLowerCase();
            var matchedGlossaryPairs = [];
            var rootGlossaryPairs = [];
            var fallbackGlossaryPairs = [];

            existingEntries.forEach(function(e) {
                var k = normalizeGlossaryLookupKey(e.source);
                if (k && !existingMap[k]) {
                    existingMap[k] = true;
                    existingKeysList.push(k);
                    var pairStr = e.target ? (e.source + ' = ' + e.target) : e.source;
                    var srcWordLower = e.source.toLowerCase();
                    var isRootWord = e.target && e.source.trim().split(/\s+/).length <= 2 && e.source.trim().length >= 2;
                    if (isRootWord) {
                        activeRootRules.push({ source: e.source.trim(), sourceLower: srcWordLower, target: e.target.trim() });
                    }
                    if (srcLower.indexOf(srcWordLower) !== -1) {
                        if (isRootWord) rootGlossaryPairs.push(pairStr);
                        else matchedGlossaryPairs.push(pairStr);
                    } else if (isRootWord && fallbackGlossaryPairs.length < 80) {
                        fallbackGlossaryPairs.push(pairStr);
                    }
                }
            });

            var referenceGlossaryPairs = rootGlossaryPairs.concat(matchedGlossaryPairs).concat(fallbackGlossaryPairs).slice(0, 240);
            var ignoreList = getGlossaryIgnoreList().slice(0, 120);

            var prompt = [
                'Extract ONLY genuinely NEW proper nouns and special Xianxia/novel terms from the chapter text below (Character names, Cultivation realms, Martial techniques/weapons, Sects/Locations).',
                'Translate each term accurately into natural Myanmar Xianxia / Wunzinn style.',
                'STRICT CONSISTENCY, ANTI-DUPLICATE & QUALITY RULES:',
                '1. MANDATORY GLOSSARY CONSISTENCY: You MUST follow the exact Myanmar translations in the EXISTING GLOSSARY below whenever translating ANY new compound term, realm, sect, skill, or family name that contains a root word from it! For example, if the Existing Glossary defines "Wu = သိုင်း", then "Wu Pavilion" MUST use "သိုင်း" (e.g. "သိုင်းမဏ္ဍပ်") and "Wu Emperor" MUST be "သိုင်းဧကရာဇ်" — NEVER contradict the user\'s defined root translation.',
                '2. NEVER re-output any term that is ALREADY in the EXISTING GLOSSARY or IGNORED LIST below.',
                '3. NEVER extract possessive or title/honorific variants of an already-saved name (e.g., if "Su Lan" is already saved, do NOT output "Su Lan\'s", "Young Master Su Lan", or "Senior Brother Su Lan").',
                '4. NEVER extract generic common English words on their own (e.g., Sword, Elder, Master, System, Host, Ding, City, Mountain, Clan, Sect, Father, Brother).',
                '5. Format EACH line strictly as: [Category] Original Term = Myanmar Translation',
                '6. Allowed Categories ONLY: ဇာတ်ကောင်, ကျင့်စဉ်, သိုင်းကွက်/လက်နက်, နေရာ/ဂိုဏ်း',
                '7. Output ONLY the formatted lines. No numbering, no commentary, no markdown.',
                buildCustomRootRulesPromptBlock() ? ('\n' + buildCustomRootRulesPromptBlock()) : '',
                referenceGlossaryPairs.length > 0 ? ('\n=== EXISTING GLOSSARY (DO NOT RE-OUTPUT THESE; STRICTLY FOLLOW THEIR MYANMAR TRANSLATIONS FOR ANY COMPOUND TERMS) ===\n' + referenceGlossaryPairs.join('\n')) : '',
                ignoreList.length > 0 ? ('\n=== IGNORED TERMS (DO NOT OUTPUT) ===\n' + ignoreList.join(', ')) : '',
                '\nChapter Text:\n' + sourceText.slice(0, 14000)
            ].join('\n');

            try {
                var result = await callGeminiWithFailover(prompt, 'You are a strict, precise Xianxia glossary extractor who never outputs duplicates or generic words.', localController.signal);
                var lines = result.split(/\n+/);
                var candidateItems = [];
                var seenNew = {};
                var validCats = ['ကျင့်စဉ်', 'ဇာတ်ကောင်', 'သိုင်းကွက်/လက်နက်', 'နေရာ/ဂိုဏ်း', 'အခြား'];

                lines.forEach(function(line) {
                    var parsed = parseNoteLineStructured(line, 0);
                    if (parsed && parsed.source && parsed.target) {
                        var key = normalizeGlossaryLookupKey(parsed.source);
                        if (!key || seenNew[key]) return;
                        if (existingMap[key] || isWordInIgnoreList(parsed.source) || isVariantOfExistingTerm(parsed.source, existingKeysList)) {
                            return;
                        }
                        seenNew[key] = true;
                        var cat = validCats.indexOf(parsed.category) !== -1 ? parsed.category : 'အခြား';
                        var matchedRootRule = null;
                        var candLower = parsed.source.toLowerCase();
                        for (var rIdx = 0; rIdx < activeRootRules.length; rIdx++) {
                            var rr = activeRootRules[rIdx];
                            if (rr.isCustom) {
                                if (candLower.indexOf(rr.sourceLower) !== -1) {
                                    matchedRootRule = rr;
                                    break;
                                }
                            } else {
                                var escapedRoot = rr.sourceLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                var wordBoundaryRe = new RegExp('(^|[^a-z0-9])' + escapedRoot + '([^a-z0-9]|$)', 'i');
                                if (wordBoundaryRe.test(candLower)) {
                                    matchedRootRule = rr;
                                    break;
                                }
                            }
                        }
                        candidateItems.push({
                            checked: true,
                            category: cat,
                            source: parsed.source,
                            target: parsed.target,
                            rootRule: matchedRootRule
                        });
                    }
                });

                // Mark matching chapter in Extracted Vault as glossary-scanned
                try {
                    var sigNow = sourceText.slice(0, 180);
                    var vMatch = getExtractedVault().filter(function(v) { return v && v.text && v.text.slice(0, 180) === sigNow; });
                    if (vMatch.length > 0) markChaptersGlossaryScanned(vMatch, candidateItems.length);
                } catch (eMark) {}

                if (candidateItems.length === 0) {
                    window.showToast('စာပိုဒ်ထဲမှ ဝေါဟာရအသစ် မတွေ့ရှိပါ (ရှိပြီးသား သို့မဟုတ် Ignore List ထဲတွင် ပါဝင်ပြီးဖြစ်ပါသည်)');
                } else {
                    pendingReviewedTerms = candidateItems;
                    window.renderGlossaryReviewList();
                    var revModal = document.getElementById('glossaryReviewModal');
                    if (revModal && revModal.classList.contains('hidden')) {
                        window.toggleModal('glossaryReviewModal');
                    }
                    window.showToast('ဝေါဟာရအသစ် (' + candidateItems.length + ') ခု တွေ့ရှိပါသည် — စစ်ဆေးရွေးချယ်ပြီး Note ထဲထည့်ပါ');
                }
            } catch (err) {
                if (!err || err.name !== 'AbortError') {
                    window.showToast((err && err.message) ? err.message : 'ဝေါဟာရရှာဖွေရာတွင် အဆင်မပြေပါ');
                }
            } finally {
                singleBtnIds.forEach(function(id) {
                    var b = document.getElementById(id);
                    if (b) b.disabled = false;
                });
                if (activeTranslationAbortController === localController) {
                    activeTranslationAbortController = null;
                    setStatusBar(false);
                }
            }
        };

        // ================= CUSTOM CHAPTER GLOSSARY SCANNER & SCANNED HISTORY TRACKER =================
        var selectedBatchGlossaryIds = {};

        function getGlossaryScannedMap() {
            try {
                var raw = safeGetItem('nf_glossary_scanned_chapters', '{}');
                var obj = JSON.parse(raw);
                return (obj && typeof obj === 'object') ? obj : {};
            } catch (e) {
                return {};
            }
        }

        function saveGlossaryScannedMap(mapObj) {
            safeSetItem('nf_glossary_scanned_chapters', JSON.stringify(mapObj || {}));
        }

        function isChapterGlossaryScanned(item) {
            if (!item) return false;
            var map = getGlossaryScannedMap();
            if (item.id && map[item.id]) return true;
            if (typeof item.chapterNum === 'number' && !isNaN(item.chapterNum) && map['ch_' + item.chapterNum]) return true;
            return false;
        }

        function markChaptersGlossaryScanned(chapters, termsCount) {
            if (!Array.isArray(chapters) || chapters.length === 0) return;
            var map = getGlossaryScannedMap();
            var now = Date.now();
            chapters.forEach(function(ch) {
                if (!ch) return;
                var info = { scannedAt: now, termsFound: termsCount || 0 };
                if (ch.id) map[ch.id] = info;
                if (typeof ch.chapterNum === 'number' && !isNaN(ch.chapterNum)) {
                    map['ch_' + ch.chapterNum] = info;
                }
            });
            saveGlossaryScannedMap(map);
            window.renderExtractedVaultList();
        }

        function getChapterShortLabel(item, fallbackIdx) {
            if (item && typeof item.chapterNum === 'number' && !isNaN(item.chapterNum)) {
                return 'Ch ' + item.chapterNum;
            }
            return '#' + ((fallbackIdx || 0) + 1);
        }

        window.openBatchGlossaryModal = function() {
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            if (!vaultList || vaultList.length === 0) {
                window.showToast('အခန်းရွေး ဝေါဟာရရှာရန် "Link မှ ထုတ်ပြီးသား မူရင်းအခန်းများ" သိုလှောင်ခန်းထဲတွင် အခန်းများ အရင်သိမ်းဆည်းပါ');
                return;
            }

            // Default selection: first 5 unscanned chapters (or first 5 chapters if all are scanned)
            selectedBatchGlossaryIds = {};
            var unscanned = vaultList.filter(function(it) { return !isChapterGlossaryScanned(it); });
            var defaultPool = unscanned.length > 0 ? unscanned.slice(0, 5) : vaultList.slice(0, 5);
            defaultPool.forEach(function(it) { selectedBatchGlossaryIds[it.id] = true; });

            // Pre-fill custom range inputs with the default selection's start/end chapter numbers
            var startInp = document.getElementById('batchGlosStartInput');
            var endInp = document.getElementById('batchGlosEndInput');
            if (defaultPool.length > 0) {
                var firstNum = defaultPool[0].chapterNum;
                var lastNum = defaultPool[defaultPool.length - 1].chapterNum;
                if (startInp) startInp.value = (typeof firstNum === 'number' && !isNaN(firstNum)) ? firstNum : '';
                if (endInp) endInp.value = (typeof lastNum === 'number' && !isNaN(lastNum)) ? lastNum : '';
            }

            var revModOpen = document.getElementById('glossaryReviewModal');
            if (revModOpen && !revModOpen.classList.contains('hidden')) {
                window.toggleModal('glossaryReviewModal');
            }
            window.renderBatchGlossaryModalList();
            var modal = document.getElementById('batchGlossaryModal');
            if (modal && modal.classList.contains('hidden')) {
                window.toggleModal('batchGlossaryModal');
            }
        };

        window.renderBatchGlossaryModalList = function() {
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            var listEl = document.getElementById('batchGlossaryChapterList');
            var statsEl = document.getElementById('batchGlossaryStatsBar');
            var summaryEl = document.getElementById('batchGlossarySelectedSummary');
            var startBtn = document.getElementById('startBatchGlossaryScanBtn');

            var scannedCount = 0;
            vaultList.forEach(function(it) { if (isChapterGlossaryScanned(it)) scannedCount++; });
            var unscannedCount = vaultList.length - scannedCount;

            if (statsEl) {
                statsEl.innerHTML =
                    '<span class="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-300 font-semibold">သိမ်းထားသည်: ' + vaultList.length + ' ခန်း</span>' +
                    '<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-semibold">✓ ရှာပြီး: ' + scannedCount + ' ခန်း</span>' +
                    '<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 font-semibold">⏳ မရှာရသေး: ' + unscannedCount + ' ခန်း</span>';
            }

            var selectedLabels = [];
            if (listEl) {
                listEl.innerHTML = vaultList.map(function(item, idx) {
                    var checked = !!selectedBatchGlossaryIds[item.id];
                    var scanned = isChapterGlossaryScanned(item);
                    var chLabel = getChapterShortLabel(item, idx);
                    if (checked) selectedLabels.push(chLabel);

                    var statusBadge = scanned
                        ? '<span class="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold shrink-0">✓ ရှာပြီး</span>'
                        : '<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-[10px] font-bold shrink-0">မရှာရသေး</span>';

                    var rowBorder = checked
                        ? 'border-purple-500/70 bg-purple-500/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-700';

                    return '<label class="flex items-center gap-2 p-2 rounded-xl border cursor-pointer transition ' + rowBorder + '">' +
                        '<input type="checkbox" ' + (checked ? 'checked' : '') + ' onchange="window.toggleBatchGlossaryChapter(\'' + item.id + '\', this.checked)" class="accent-purple-500 w-4 h-4 shrink-0">' +
                        '<span class="px-2 py-0.5 rounded-md bg-orange-500/20 border border-orange-500/40 text-orange-300 text-[11px] font-bold shrink-0">' + escapeHtml(chLabel) + '</span>' +
                        '<div class="min-w-0 flex-1">' +
                            '<div class="text-xs font-medium text-slate-100 truncate">' + escapeHtml(item.title) + '</div>' +
                            '<div class="text-[10px] text-slate-400">' + item.text.length.toLocaleString() + ' စာလုံး</div>' +
                        '</div>' +
                        statusBadge +
                    '</label>';
                }).join('');
            }

            if (summaryEl) {
                if (selectedLabels.length === 0) {
                    summaryEl.textContent = 'ရွေးချယ်ထားသော အခန်းမရှိသေးပါ — အပေါ်မှ အခန်းများကို အမှန်ခြစ်၍ ရွေးချယ်ပါ';
                } else {
                    var previewText = selectedLabels.length <= 12
                        ? selectedLabels.join(', ')
                        : (selectedLabels.slice(0, 10).join(', ') + ' ... ' + selectedLabels[selectedLabels.length - 1]);
                    summaryEl.textContent = 'ရွေးချယ်ထားသည် (' + selectedLabels.length + ' ခန်း): ' + previewText;
                }
            }
            if (startBtn) {
                startBtn.disabled = selectedLabels.length === 0;
                startBtn.textContent = selectedLabels.length > 0
                    ? ('🔍 ရွေးထားသော (' + selectedLabels.length + ') ခန်း ဝေါဟာရရှာမည်')
                    : '🔍 အခန်းအရင်ရွေးချယ်ပါ';
            }
        };

        window.toggleBatchGlossaryChapter = function(id, isChecked) {
            if (isChecked) selectedBatchGlossaryIds[id] = true;
            else delete selectedBatchGlossaryIds[id];
            window.renderBatchGlossaryModalList();
        };

        window.selectBatchGlossaryByRange = function() {
            var startVal = parseInt((document.getElementById('batchGlosStartInput') || {}).value, 10);
            var endVal = parseInt((document.getElementById('batchGlosEndInput') || {}).value, 10);
            if (isNaN(startVal) || isNaN(endVal)) {
                window.showToast('အစအခန်းနံပါတ် နှင့် အဆုံးအခန်းနံပါတ် နှစ်ခုလုံး ထည့်ပါ (ဥပမာ - 271 မှ 275)');
                return;
            }
            var lo = Math.min(startVal, endVal);
            var hi = Math.max(startVal, endVal);
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            selectedBatchGlossaryIds = {};
            var matched = 0;
            vaultList.forEach(function(it) {
                if (typeof it.chapterNum === 'number' && !isNaN(it.chapterNum) && it.chapterNum >= lo && it.chapterNum <= hi) {
                    selectedBatchGlossaryIds[it.id] = true;
                    matched++;
                }
            });
            window.renderBatchGlossaryModalList();
            if (matched === 0) {
                window.showToast('သိုလှောင်ခန်းထဲတွင် Chapter ' + lo + ' မှ ' + hi + ' အတွင်း အခန်းမတွေ့ရှိပါ');
            } else {
                window.showToast('Chapter ' + lo + ' မှ ' + hi + ' အတွင်း (' + matched + ') ခန်းကို ရွေးချယ်ပြီးပါပြီ');
            }
        };

        window.quickSelectBatchGlossary = function(count, onlyUnscanned) {
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            var pool = onlyUnscanned ? vaultList.filter(function(it) { return !isChapterGlossaryScanned(it); }) : vaultList;
            if (pool.length === 0) {
                window.showToast('သိမ်းထားသော အခန်းအားလုံး ဝေါဟာရရှာပြီးသားဖြစ်နေပါသည် (ပြန်ရှာလိုပါက ကိုယ်တိုင်အမှန်ခြစ်၍ ရွေးနိုင်သည်)');
                return;
            }
            var picked = pool.slice(0, count);
            selectedBatchGlossaryIds = {};
            picked.forEach(function(it) { selectedBatchGlossaryIds[it.id] = true; });

            var startInp = document.getElementById('batchGlosStartInput');
            var endInp = document.getElementById('batchGlosEndInput');
            if (picked.length > 0) {
                if (startInp && typeof picked[0].chapterNum === 'number') startInp.value = picked[0].chapterNum;
                if (endInp && typeof picked[picked.length - 1].chapterNum === 'number') endInp.value = picked[picked.length - 1].chapterNum;
            }
            window.renderBatchGlossaryModalList();
        };

        window.selectAllBatchGlossary = function(selectAll) {
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            selectedBatchGlossaryIds = {};
            if (selectAll) {
                vaultList.forEach(function(it) { selectedBatchGlossaryIds[it.id] = true; });
            }
            window.renderBatchGlossaryModalList();
        };

        window.clearGlossaryScannedHistory = function() {
            window.askConfirmModal('ဝေါဟာရရှာပြီးသား အခန်းမှတ်တမ်းအားလုံးကို ရှင်းလင်းမည်လား? (Note ထဲသိမ်းပြီးသား ဝေါဟာရများ မပျက်ပါ)', function() {
                saveGlossaryScannedMap({});
                window.renderExtractedVaultList();
                window.renderBatchGlossaryModalList();
                window.showToast('ဝေါဟာရရှာပြီးသား အခန်းမှတ်တမ်းကို ရှင်းလင်းပြီးပါပြီ');
            });
        };

        window.runSelectedBatchGlossaryScan = async function() {
            var vaultList = sortExtractedVaultAscending(getExtractedVault());
            var selectedChapters = vaultList.filter(function(it) { return !!selectedBatchGlossaryIds[it.id]; });
            if (selectedChapters.length === 0) {
                window.showToast('ဝေါဟာရရှာရန် အခန်းအနည်းဆုံး ၁ ခန်း ရွေးချယ်ပါ');
                return;
            }
            var modal = document.getElementById('batchGlossaryModal');
            if (modal && !modal.classList.contains('hidden')) {
                window.toggleModal('batchGlossaryModal');
            }
            var notesMod2 = document.getElementById('notesModal');
            if (notesMod2 && !notesMod2.classList.contains('hidden')) {
                window.toggleModal('notesModal');
            }
            await window.extractGlossaryTermsBatchChaptersWithAI(selectedChapters);
        };

        window.extractGlossaryTermsBatchChaptersWithAI = async function(selectedChapters) {
            if (!Array.isArray(selectedChapters) || selectedChapters.length === 0) return;

            var batchBtnIds = ['aiTermSearchBtn', 'aiTermBatchPickerBtn'];
            batchBtnIds.forEach(function(id) {
                var b = document.getElementById(id);
                if (b) b.disabled = true;
            });

            if (activeTranslationAbortController) activeTranslationAbortController.abort();
            var localBatchController = new AbortController();
            activeTranslationAbortController = localBatchController;

            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var existingAllText = getProfileCombinedText(prof) + '\n' + getProfileCombinedText(noteProfilesStore.global);
            var existingEntries = parseAllNoteEntries(existingAllText);
            var existingMap = {};
            var existingKeysList = [];
            var activeRootRules = [];
            var userCustomRoots = getCustomRootRules();
            userCustomRoots.forEach(function(r) {
                if (r && r.source && r.target) {
                    activeRootRules.push({
                        source: r.source.trim(),
                        sourceLower: r.source.trim().toLowerCase(),
                        target: r.target.trim(),
                        isCustom: true
                    });
                }
            });

            existingEntries.forEach(function(e) {
                var k = normalizeGlossaryLookupKey(e.source);
                if (k && !existingMap[k]) {
                    existingMap[k] = true;
                    existingKeysList.push(k);
                    var srcWordLower = e.source.toLowerCase();
                    var isRootWord = e.target && e.source.trim().split(/\s+/).length <= 2 && e.source.trim().length >= 2;
                    if (isRootWord) {
                        activeRootRules.push({ source: e.source.trim(), sourceLower: srcWordLower, target: e.target.trim() });
                    }
                }
            });

            var ignoreList = getGlossaryIgnoreList().slice(0, 120);
            var validCats = ['ကျင့်စဉ်', 'ဇာတ်ကောင်', 'သိုင်းကွက်/လက်နက်', 'နေရာ/ဂိုဏ်း', 'အခြား'];
            var candidateItems = [];
            var seenNew = {};

            // Process in chunks of up to 5 chapters per AI call for accuracy and token safety
            var chunkSize = 5;
            var chunks = [];
            for (var c = 0; c < selectedChapters.length; c += chunkSize) {
                chunks.push(selectedChapters.slice(c, c + chunkSize));
            }

            var scannedChaptersDone = [];
            var abortedMidway = false;

            try {
                for (var bIdx = 0; bIdx < chunks.length; bIdx++) {
                    if (localBatchController.signal.aborted) {
                        abortedMidway = true;
                        break;
                    }
                    if (bIdx > 0) {
                        await sleepAbortable(1200, localBatchController.signal);
                    }
                    var chunk = chunks[bIdx];
                    var chunkLabels = chunk.map(function(ch, idx) { return getChapterShortLabel(ch, bIdx * chunkSize + idx); });
                    var chunkRangeLabel = chunkLabels.length === 1
                        ? chunkLabels[0]
                        : (chunkLabels[0] + '–' + chunkLabels[chunkLabels.length - 1]);

                    setStatusBar(true, '🔍 ဝေါဟာရရှာနေသည် (' + chunkRangeLabel + ' • အပိုင်း ' + (bIdx + 1) + '/' + chunks.length + ')...', true);

                    var perChapterCharCap = Math.floor(35000 / chunk.length);
                    var combinedText = chunk.map(function(ch, idx) {
                        var chHeader = (typeof ch.chapterNum === 'number' && !isNaN(ch.chapterNum))
                            ? ('=== Chapter ' + ch.chapterNum + (ch.title ? (' - ' + ch.title) : '') + ' ===')
                            : ('=== ' + (ch.title || ('Chapter ' + (bIdx * chunkSize + idx + 1))) + ' ===');
                        return chHeader + '\n' + String(ch.text || '').trim().slice(0, perChapterCharCap);
                    }).join('\n\n');

                    var srcLower = combinedText.toLowerCase();
                    var matchedGlossaryPairs = [];
                    var rootGlossaryPairs = [];
                    var fallbackGlossaryPairs = [];

                    existingEntries.forEach(function(e) {
                        var pairStr = e.target ? (e.source + ' = ' + e.target) : e.source;
                        var srcWordLower = e.source.toLowerCase();
                        var isRootWord = e.target && e.source.trim().split(/\s+/).length <= 2 && e.source.trim().length >= 2;
                        if (srcLower.indexOf(srcWordLower) !== -1) {
                            if (isRootWord) rootGlossaryPairs.push(pairStr);
                            else matchedGlossaryPairs.push(pairStr);
                        } else if (isRootWord && fallbackGlossaryPairs.length < 80) {
                            fallbackGlossaryPairs.push(pairStr);
                        }
                    });
                    candidateItems.forEach(function(ci) {
                        matchedGlossaryPairs.push(ci.source + ' = ' + ci.target);
                    });

                    var referenceGlossaryPairs = rootGlossaryPairs.concat(matchedGlossaryPairs).concat(fallbackGlossaryPairs).slice(0, 260);

                    var prompt = [
                        'Extract ONLY genuinely NEW proper nouns and special Xianxia/novel terms from the multiple chapters below (Character names, Cultivation realms, Martial techniques/weapons, Sects/Locations).',
                        'Translate each term accurately into natural Myanmar Xianxia / Wunzinn style.',
                        'STRICT CONSISTENCY, ANTI-DUPLICATE & QUALITY RULES:',
                        '1. MANDATORY GLOSSARY CONSISTENCY: You MUST follow the exact Myanmar translations in the EXISTING GLOSSARY below whenever translating ANY new compound term, realm, sect, skill, or family name that contains a root word from it! For example, if the Existing Glossary defines "Wu = သိုင်း", then "Wu Pavilion" MUST use "သိုင်း" (e.g. "သိုင်းမဏ္ဍပ်") and "Wu Emperor" MUST be "သိုင်းဧကရာဇ်" — NEVER contradict the user\'s defined root translation.',
                        '2. NEVER re-output any term that is ALREADY in the EXISTING GLOSSARY or IGNORED LIST below.',
                        '3. NEVER extract possessive or title/honorific variants of an already-saved name (e.g., if "Su Lan" is already saved, do NOT output "Su Lan\'s", "Young Master Su Lan", or "Senior Brother Su Lan").',
                        '4. NEVER extract generic common English words on their own (e.g., Sword, Elder, Master, System, Host, Ding, City, Mountain, Clan, Sect, Father, Brother).',
                        '5. Format EACH line strictly as: [Category] Original Term = Myanmar Translation',
                        '6. Allowed Categories ONLY: ဇာတ်ကောင်, ကျင့်စဉ်, သိုင်းကွက်/လက်နက်, နေရာ/ဂိုဏ်း',
                        '7. Output ONLY the formatted lines. No numbering, no commentary, no markdown.',
                        buildCustomRootRulesPromptBlock() ? ('\n' + buildCustomRootRulesPromptBlock()) : '',
                        referenceGlossaryPairs.length > 0 ? ('\n=== EXISTING GLOSSARY (DO NOT RE-OUTPUT THESE; STRICTLY FOLLOW THEIR MYANMAR TRANSLATIONS FOR ANY COMPOUND TERMS) ===\n' + referenceGlossaryPairs.join('\n')) : '',
                        ignoreList.length > 0 ? ('\n=== IGNORED TERMS (DO NOT OUTPUT) ===\n' + ignoreList.join(', ')) : '',
                        '\nChapters Text (' + chunkRangeLabel + '):\n' + combinedText
                    ].join('\n');

                    var result = await callGeminiWithFailover(prompt, 'You are a strict, precise Xianxia glossary extractor who never outputs duplicates or generic words.', localBatchController.signal);
                    var chunkNewCount = 0;
                    var lines = result.split(/\n+/);
                    lines.forEach(function(line) {
                        var parsed = parseNoteLineStructured(line, 0);
                        if (parsed && parsed.source && parsed.target) {
                            var key = normalizeGlossaryLookupKey(parsed.source);
                            if (!key || seenNew[key]) return;
                            if (existingMap[key] || isWordInIgnoreList(parsed.source) || isVariantOfExistingTerm(parsed.source, existingKeysList)) {
                                return;
                            }
                            seenNew[key] = true;
                            existingMap[key] = true;
                            existingKeysList.push(key);
                            chunkNewCount++;
                            var cat = validCats.indexOf(parsed.category) !== -1 ? parsed.category : 'အခြား';
                            var matchedRootRule = null;
                            var candLower = parsed.source.toLowerCase();
                            for (var rIdx = 0; rIdx < activeRootRules.length; rIdx++) {
                                var rr = activeRootRules[rIdx];
                                if (rr.isCustom) {
                                    if (candLower.indexOf(rr.sourceLower) !== -1) {
                                        matchedRootRule = rr;
                                        break;
                                    }
                                } else {
                                    var escapedRoot = rr.sourceLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                                    var wordBoundaryRe = new RegExp('(^|[^a-z0-9])' + escapedRoot + '([^a-z0-9]|$)', 'i');
                                    if (wordBoundaryRe.test(candLower)) {
                                        matchedRootRule = rr;
                                        break;
                                    }
                                }
                            }
                            candidateItems.push({
                                checked: true,
                                category: cat,
                                source: parsed.source,
                                target: parsed.target,
                                rootRule: matchedRootRule
                            });
                        }
                    });
                    markChaptersGlossaryScanned(chunk, chunkNewCount);
                    scannedChaptersDone = scannedChaptersDone.concat(chunk);
                }

                var doneRangeDesc = scannedChaptersDone.length === 1
                    ? getChapterShortLabel(scannedChaptersDone[0], 0)
                    : (scannedChaptersDone.length > 1
                        ? (getChapterShortLabel(scannedChaptersDone[0], 0) + '–' + getChapterShortLabel(scannedChaptersDone[scannedChaptersDone.length - 1], scannedChaptersDone.length - 1) + ' (' + scannedChaptersDone.length + ' ခန်း)')
                        : '0 ခန်း');

                if (candidateItems.length === 0) {
                    if (!abortedMidway) {
                        window.showToast(doneRangeDesc + ' ကို စစ်ဆေးပြီးပါပြီ — ဝေါဟာရအသစ် မတွေ့ရှိပါ (✓ ရှာပြီးဟု မှတ်သားပြီးပါပြီ)');
                    }
                } else {
                    pendingReviewedTerms = candidateItems;
                    window.renderGlossaryReviewList();
                    var revModal = document.getElementById('glossaryReviewModal');
                    if (revModal && revModal.classList.contains('hidden')) {
                        window.toggleModal('glossaryReviewModal');
                    }
                    window.showToast(doneRangeDesc + ' မှ ဝေါဟာရအသစ် (' + candidateItems.length + ') ခု တွေ့ရှိပါသည် — စစ်ဆေးရွေးချယ်ပြီး Note ထဲထည့်ပါ');
                }
            } catch (err) {
                if (candidateItems.length > 0) {
                    pendingReviewedTerms = candidateItems;
                    window.renderGlossaryReviewList();
                    var revModalErr = document.getElementById('glossaryReviewModal');
                    if (revModalErr && revModalErr.classList.contains('hidden')) {
                        window.toggleModal('glossaryReviewModal');
                    }
                    window.showToast('အခန်း ' + scannedChaptersDone.length + ' ခန်းမှ တွေ့ရှိပြီးသား ဝေါဟာရ (' + candidateItems.length + ') ခုကို ပြသထားပါသည်');
                } else if (err && err.name !== 'AbortError') {
                    window.showToast(err.message || 'အခန်းများစုပေါင်း ဝေါဟာရရှာဖွေရာတွင် အဆင်မပြေပါ');
                }
            } finally {
                batchBtnIds.forEach(function(id) {
                    var b = document.getElementById(id);
                    if (b) b.disabled = false;
                });
                if (activeTranslationAbortController === localBatchController) {
                    activeTranslationAbortController = null;
                    setStatusBar(false);
                }
            }
        };

        window.cancelActiveTranslation = function() {
            if (activeTranslationAbortController) {
                activeTranslationAbortController.abort();
                activeTranslationAbortController = null;
            }
            var exBtn = document.getElementById('extractBtn');
            if (exBtn) exBtn.disabled = false;
            var trBtn = document.getElementById('translateBtn');
            if (trBtn) trBtn.disabled = false;
            ['aiTermSearchBtn', 'aiTermBatchPickerBtn'].forEach(function(id) {
                var b = document.getElementById(id);
                if (b) b.disabled = false;
            });
            setStatusBar(false);
            window.showToast('လုပ်ဆောင်နေမှုကို ရပ်တန့်လိုက်ပါပြီ');
        };

        // ================= NOTE EDITOR UTILITIES (UNDO/REDO, QUICK ADD, DEDUPE, SORT, TXT) =================
        function pushNoteUndoState(val) {
            if (val === lastRecordedNoteValue) return;
            noteUndoStack.push(lastRecordedNoteValue);
            if (noteUndoStack.length > 40) noteUndoStack.shift();
            noteRedoStack = [];
            lastRecordedNoteValue = val;
            updateNoteUndoRedoButtons();
        }

        function updateNoteUndoRedoButtons() {
            var uBtn = document.getElementById('undoNotesBtn');
            var rBtn = document.getElementById('redoNotesBtn');
            if (uBtn) uBtn.disabled = noteUndoStack.length === 0;
            if (rBtn) rBtn.disabled = noteRedoStack.length === 0;
        }

        window.recordNoteHistoryOnInput = function(val) {
            pushNoteUndoState(val);
            window.updateNoteStatsAndCards();
        };

        window.undoUserNotes = function() {
            var area = document.getElementById('userNotesInput');
            if (!area || noteUndoStack.length === 0) return;
            noteRedoStack.push(area.value);
            var prev = noteUndoStack.pop();
            area.value = prev;
            lastRecordedNoteValue = prev;
            updateNoteUndoRedoButtons();
            window.updateNoteStatsAndCards();
        };

        window.redoUserNotes = function() {
            var area = document.getElementById('userNotesInput');
            if (!area || noteRedoStack.length === 0) return;
            noteUndoStack.push(area.value);
            var next = noteRedoStack.pop();
            area.value = next;
            lastRecordedNoteValue = next;
            updateNoteUndoRedoButtons();
            window.updateNoteStatsAndCards();
        };

        window.addQuickGlossaryTerm = function() {
            var catEl = document.getElementById('quickTermCategory');
            var srcEl = document.getElementById('quickTermSource');
            var tgtEl = document.getElementById('quickTermTarget');
            var area = document.getElementById('userNotesInput');

            var cat = catEl ? catEl.value : 'အခြား';
            var src = srcEl ? srcEl.value.trim() : '';
            var tgt = tgtEl ? tgtEl.value.trim() : '';

            if (!src || !tgt) {
                window.showToast('မူရင်းစာလုံးနှင့် မြန်မာပြန် နှစ်ခုလုံး ထည့်သွင်းပါ');
                return;
            }

            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var newLine = '[' + cat + '] ' + src + ' = ' + tgt;
            var currentVal = (area ? area.value : (prof.notes || '')).trim();
            pushNoteUndoState(currentVal);

            var updated = currentVal ? (newLine + '\n' + currentVal) : newLine;
            if (area) area.value = updated;
            prof.notes = updated;
            lastRecordedNoteValue = updated;

            if (srcEl) srcEl.value = '';
            if (tgtEl) tgtEl.value = '';
            if (srcEl) srcEl.focus();

            window.checkAndAutoArchive500(false);
            persistNoteProfilesStore();
            syncSqlDump();
            window.showToast('"' + src + ' = ' + tgt + '" ကို ထည့်သွင်းပြီးပါပြီ');
        };

        window.saveUserNotes = function(silent) {
            var area = document.getElementById('userNotesInput');
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            if (area && prof) {
                prof.notes = area.value;
            }
            window.checkAndAutoArchive500(Boolean(silent));
            persistNoteProfilesStore();
            syncSqlDump();
            if (!silent) {
                window.toggleModal('notesModal');
                window.showToast('ဝေါဟာရ မှတ်စုများကို သိမ်းဆည်းပြီးပါပြီ');
            }
        };

        window.clearUserNotes = function() {
            window.askConfirmModal('လက်ရှိ Note အကွက်ထဲရှိ ဝေါဟာရအားလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                var area = document.getElementById('userNotesInput');
                var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
                if (area) {
                    pushNoteUndoState(area.value);
                    area.value = '';
                }
                if (prof) prof.notes = '';
                lastRecordedNoteValue = '';
                persistNoteProfilesStore();
                syncSqlDump();
                window.showToast('လက်ရှိ Note အကွက်ကို ရှင်းလင်းလိုက်ပါပြီ');
            });
        };

        window.deduplicateAndCleanNotes = function() {
            var area = document.getElementById('userNotesInput');
            if (!area) return;
            pushNoteUndoState(area.value);
            var cleaned = mergeUniqueNoteTextBlocks('', area.value);
            area.value = cleaned;
            lastRecordedNoteValue = cleaned;
            window.saveUserNotes(true);
            window.showToast('ထပ်နေသော ဝေါဟာရများကို ရှင်းလင်းပြီးပါပြီ');
        };

        window.sortGlossaryNotesAZ = function() {
            var area = document.getElementById('userNotesInput');
            if (!area) return;
            pushNoteUndoState(area.value);
            var entries = parseAllNoteEntries(area.value);
            entries.sort(function(a, b) {
                return a.source.localeCompare(b.source);
            });
            area.value = entries.map(function(e) { return e.raw; }).join('\n');
            lastRecordedNoteValue = area.value;
            window.saveUserNotes(true);
            window.showToast('ဝေါဟာရများကို A မှ Z အစဉ်လိုက် စီပြီးပါပြီ');
        };

        window.filterGlossaryNotePreview = function(query) {
            var preview = document.getElementById('glossarySearchMatchPreview');
            if (!preview) return;
            var q = String(query || '').trim().toLowerCase();
            if (!q) {
                preview.classList.add('hidden');
                return;
            }
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var entries = parseAllNoteEntries(getProfileCombinedText(prof));
            var matches = entries.filter(function(e) {
                return e.raw.toLowerCase().indexOf(q) !== -1;
            });
            preview.classList.remove('hidden');
            if (matches.length === 0) {
                preview.innerHTML = '<div class="text-xs text-slate-400">"' + escapeHtml(query) + '" နှင့် ကိုက်ညီသော ဝေါဟာရ မတွေ့ပါ</div>';
            } else {
                preview.innerHTML = '<div class="text-[11px] text-amber-300 font-bold mb-1">တွေ့ရှိသော ဝေါဟာရ (' + matches.length + ') ခု:</div>' +
                    '<div class="text-xs text-slate-200 max-h-28 overflow-y-auto space-y-0.5">' +
                    matches.slice(0, 30).map(function(m) {
                        return '<div>• ' + escapeHtml(m.raw) + '</div>';
                    }).join('') +
                    '</div>';
            }
        };

        window.exportGlossaryNoteTxt = function() {
            var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
            var content = getProfileCombinedText(prof);
            if (!content.trim()) {
                window.showToast('ထုတ်ယူရန် Note ထဲတွင် ဝေါဟာရ မရှိသေးပါ');
                return;
            }
            var blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
            triggerMobileSafeDownload(blob, 'NovelFlow_Glossary_' + (prof.id || 'global') + '.txt', 'text/plain');
            window.showToast('Note နှင့် Archive ဝေါဟာရများကို .TXT ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        window.importGlossaryNoteTxt = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function(e) {
                var importedText = String(e.target.result || '');
                var area = document.getElementById('userNotesInput');
                var prof = noteProfilesStore[activeNoteProfileId] || noteProfilesStore.global;
                var merged = mergeUniqueNoteTextBlocks((area ? area.value : prof.notes), importedText);
                if (area) area.value = merged;
                prof.notes = merged;
                window.checkAndAutoArchive500(true);
                persistNoteProfilesStore();
                syncSqlDump();
                window.showToast('.TXT ဖိုင်ထဲမှ ဝေါဟာရများကို ပေါင်းထည့်ပြီးပါပြီ');
            };
            reader.readAsText(file, 'UTF-8');
            event.target.value = '';
        };

        window.updateNoteBadge = function(flag) {
            var badge = document.getElementById('noteBadge');
            if (!badge) return;
            if (flag) badge.classList.remove('hidden');
            else badge.classList.add('hidden');
        };

        // ================= SQL LIBRARY CRUD, SEARCH, HISTORY & SQL IMPORT/EXPORT =================
        function getLibraryNovels() {
            if (cachedLibraryNovels) return cachedLibraryNovels;
            var raw = safeGetItem('nf_sql_library_novels', '');
            if (raw) {
                try {
                    var parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        cachedLibraryNovels = parsed;
                        return cachedLibraryNovels;
                    }
                } catch (e) {}
            }
            cachedLibraryNovels = JSON.parse(JSON.stringify(defaultSampleNovels));
            saveLibraryNovels(cachedLibraryNovels);
            return cachedLibraryNovels;
        }

        function saveLibraryNovels(novels) {
            cachedLibraryNovels = novels;
            var jsonStr = JSON.stringify(novels);
            safeSetItem('nf_sql_library_novels', jsonStr);
            idbSaveKey('nf_sql_library_novels', novels);
            syncSqlDump();
            window.renderLibraryCards();
            window.renderHistoryList();
            window.updateProfileStats();
            window.populateWordExportDropdowns();
        }

        function syncSqlDump() {
            var novels = getLibraryNovels();
            var sqlLines = [
                '-- NovelFlow Studio SQLite / MySQL Compatible Backup',
                '-- Generated: ' + new Date().toISOString(),
                'CREATE TABLE IF NOT EXISTS novels (id TEXT PRIMARY KEY, title TEXT, cover TEXT, updated_at INTEGER);',
                'CREATE TABLE IF NOT EXISTS chapters (id TEXT PRIMARY KEY, novel_id TEXT, label TEXT, content TEXT, created_at INTEGER);',
                'CREATE TABLE IF NOT EXISTS glossary_profiles (id TEXT PRIMARY KEY, name TEXT, notes TEXT, archived_notes TEXT, tone_preset TEXT);',
                ''
            ];

            novels.forEach(function(n) {
                sqlLines.push("INSERT OR REPLACE INTO novels (id, title, cover, updated_at) VALUES ('" +
                    escapeSql(n.id) + "', '" + escapeSql(n.title) + "', '" + escapeSql(n.cover || '') + "', " + (n.updatedAt || Date.now()) + ");");
                (n.chapters || []).forEach(function(ch) {
                    sqlLines.push("INSERT OR REPLACE INTO chapters (id, novel_id, label, content, created_at) VALUES ('" +
                        escapeSql(ch.id) + "', '" + escapeSql(n.id) + "', '" + escapeSql(ch.label) + "', '" + escapeSql(ch.content) + "', " + (ch.timestamp || Date.now()) + ");");
                });
            });

            Object.keys(noteProfilesStore).forEach(function(pid) {
                var p = noteProfilesStore[pid];
                sqlLines.push("INSERT OR REPLACE INTO glossary_profiles (id, name, notes, archived_notes, tone_preset) VALUES ('" +
                    escapeSql(p.id) + "', '" + escapeSql(p.name) + "', '" + escapeSql(p.notes || '') + "', '" + escapeSql(p.archivedNotes || '') + "', '" + escapeSql(p.tonePreset || '') + "');");
            });

            var dump = sqlLines.join('\n');
            safeSetItem('nf_sql_backup_dump', dump);
            idbSaveKey('nf_sql_backup_dump', dump);
            return dump;
        }

        function escapeSql(str) {
            return String(str || '').replace(/'/g, "''").replace(/\r?\n/g, '\\n');
        }

        function unescapeSql(str) {
            return String(str || '').replace(/\\n/g, '\n').replace(/''/g, "'");
        }

        window.exportSqlFile = function() {
            var dump = syncSqlDump();
            var blob = new Blob([dump], { type: 'application/sql;charset=utf-8;' });
            var dateStr = new Date().toISOString().slice(0, 10);
            triggerMobileSafeDownload(blob, 'NovelFlow_Library_' + dateStr + '.sql', 'application/sql');
            window.showToast('SQL Database ဖိုင် (.sql) ထုတ်ယူပြီးပါပြီ');
        };

        window.triggerSqlImport = function() {
            var inp = document.getElementById('sqlImportFileInput');
            if (inp) inp.click();
        };

        window.handleSqlFileImport = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function(e) {
                var raw = String(e.target.result || '');
                try {
                    if (raw.trim().charAt(0) === '{' || raw.trim().charAt(0) === '[') {
                        var jsonNovels = JSON.parse(raw);
                        if (Array.isArray(jsonNovels)) {
                            saveLibraryNovels(jsonNovels);
                            window.showToast('JSON Library ဖိုင်ကို အောင်မြင်စွာ ပြန်သွင်းပြီးပါပြီ');
                            return;
                        }
                    }

                    var novelsMap = {};
                    var existing = getLibraryNovels();
                    existing.forEach(function(n) { novelsMap[n.id] = n; });

                    var novelRegex = /INSERT\s+(?:OR\s+REPLACE\s+)?INTO\s+novels\s*\([^)]+\)\s*VALUES\s*\('((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*(\d+)\);/gi;
                    var m;
                    while ((m = novelRegex.exec(raw)) !== null) {
                        var nid = unescapeSql(m[1]);
                        if (!novelsMap[nid]) {
                            novelsMap[nid] = {
                                id: nid,
                                title: unescapeSql(m[2]),
                                cover: unescapeSql(m[3]),
                                updatedAt: parseInt(m[4], 10) || Date.now(),
                                chapters: []
                            };
                        }
                    }

                    var chRegex = /INSERT\s+(?:OR\s+REPLACE\s+)?INTO\s+chapters\s*\([^)]+\)\s*VALUES\s*\('((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*(\d+)\);/gi;
                    var importedChCount = 0;
                    while ((m = chRegex.exec(raw)) !== null) {
                        var cid = unescapeSql(m[1]);
                        var cnid = unescapeSql(m[2]);
                        var clabel = unescapeSql(m[3]);
                        var ccontent = unescapeSql(m[4]);
                        var cts = parseInt(m[5], 10) || Date.now();
                        if (!novelsMap[cnid]) {
                            novelsMap[cnid] = { id: cnid, title: 'Imported Novel', cover: '', updatedAt: cts, chapters: [] };
                        }
                        var idx = novelsMap[cnid].chapters.findIndex(function(c) { return c.id === cid; });
                        var chObj = { id: cid, label: clabel, content: ccontent, timestamp: cts };
                        if (idx !== -1) novelsMap[cnid].chapters[idx] = chObj;
                        else novelsMap[cnid].chapters.push(chObj);
                        importedChCount++;
                    }

                    var profRegex = /INSERT\s+(?:OR\s+REPLACE\s+)?INTO\s+glossary_profiles\s*\([^)]+\)\s*VALUES\s*\('((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)'\);/gi;
                    while ((m = profRegex.exec(raw)) !== null) {
                        var pid = unescapeSql(m[1]);
                        noteProfilesStore[pid] = {
                            id: pid,
                            name: unescapeSql(m[2]),
                            notes: unescapeSql(m[3]),
                            archivedNotes: unescapeSql(m[4]),
                            tonePreset: unescapeSql(m[5])
                        };
                    }
                    persistNoteProfilesStore();

                    var mergedList = Object.keys(novelsMap).map(function(k) { return novelsMap[k]; });
                    saveLibraryNovels(mergedList);
                    window.showToast('SQL Database ဖိုင်ထဲမှ အခန်း (' + importedChCount + ') ခန်းကို အောင်မြင်စွာ ပြန်သွင်းပြီးပါပြီ');
                } catch (err) {
                    window.showToast('SQL ဖိုင် ဖတ်ရှုရာတွင် ပုံစံမမှန်ကန်ပါ');
                }
            };
            reader.readAsText(file, 'UTF-8');
            event.target.value = '';
        };

        // ================= SAVE CHAPTER MODAL & COVER COMPRESSION =================
        function getChapterNumberFromActiveLink() {
            var urlEl = document.getElementById('novelUrl');
            var activeUrl = (urlEl && urlEl.value.trim()) ? urlEl.value.trim() : (lastExtractedNovelUrl || '');
            if (!activeUrl) return null;
            return extractChapterNumberFromSource('', activeUrl, '');
        }

        window.openSaveChapterModal = function(presetNovelId) {
            var novels = getLibraryNovels();
            var sel = document.getElementById('existingNovelSelect');
            var titleInp = document.getElementById('saveNovelTitle');
            var chLabelInp = document.getElementById('saveChapterLabel');
            var contentArea = document.getElementById('saveChapterContent');
            var outBox = document.getElementById('translatedText');
            var linkChNum = getChapterNumberFromActiveLink();

            tempUploadedCover = '';

            if (sel) {
                sel.innerHTML = '<option value="">-- ဝတ္ထုအသစ် သို့မဟုတ် လက်ရှိဝတ္ထု ရွေးပါ --</option>';
                novels.forEach(function(n) {
                    var opt = document.createElement('option');
                    opt.value = n.id;
                    opt.textContent = n.title + ' (' + (n.chapters ? n.chapters.length : 0) + ' ခန်း)';
                    sel.appendChild(opt);
                });
                if (presetNovelId) sel.value = presetNovelId;
            }

            if (presetNovelId) {
                window.onSelectExistingNovel(presetNovelId);
            } else if (novels.length > 0 && titleInp && !titleInp.value) {
                titleInp.value = novels[0].title;
                if (sel) sel.value = novels[0].id;
                var nextNum = linkChNum !== null ? linkChNum : ((novels[0].chapters ? novels[0].chapters.length : 0) + 1);
                if (chLabelInp) chLabelInp.value = 'အခန်း (' + nextNum + ')';
            } else if (chLabelInp) {
                if (linkChNum !== null) {
                    chLabelInp.value = 'အခန်း (' + linkChNum + ')';
                } else if (!chLabelInp.value) {
                    chLabelInp.value = 'အခန်း (၁)';
                }
            }

            if (linkChNum !== null && chLabelInp) {
                chLabelInp.value = 'အခန်း (' + linkChNum + ')';
            }

            if (contentArea && outBox) {
                contentArea.value = outBox.value.trim();
            }

            window.toggleModal('saveChapterModal');
        };

        window.onSelectExistingNovel = function(novelId) {
            var novels = getLibraryNovels();
            var found = novels.find(function(n) { return n.id === novelId; });
            var titleInp = document.getElementById('saveNovelTitle');
            var chLabelInp = document.getElementById('saveChapterLabel');
            var linkChNum = getChapterNumberFromActiveLink();
            if (found) {
                if (titleInp) titleInp.value = found.title;
                var nextNum = linkChNum !== null ? linkChNum : ((found.chapters ? found.chapters.length : 0) + 1);
                if (chLabelInp) chLabelInp.value = 'အခန်း (' + nextNum + ')';
            }
        };

        function compressImageDataUrl(file, maxW, maxH, callback) {
            var reader = new FileReader();
            reader.onload = function(e) {
                var img = new Image();
                img.onload = function() {
                    var ratio = Math.min(maxW / img.width, maxH / img.height, 1);
                    var w = Math.round(img.width * ratio);
                    var h = Math.round(img.height * ratio);
                    var canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    var ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    callback(canvas.toDataURL('image/jpeg', 0.78));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        window.handleCoverUpload = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            compressImageDataUrl(file, 320, 440, function(dataUrl) {
                tempUploadedCover = dataUrl;
                window.showToast('မျက်နှာဖုံးပုံကို အရွယ်အစားချုံ့ပြီး အသင့်ပြင်ဆင်ပြီးပါပြီ');
            });
        };

        window.confirmSaveToLibrary = function() {
            var title = (document.getElementById('saveNovelTitle').value || '').trim();
            var label = (document.getElementById('saveChapterLabel').value || '').trim();
            var content = (document.getElementById('saveChapterContent').value || '').trim();
            var selectedId = document.getElementById('existingNovelSelect').value;

            if (!title) {
                window.showToast('ဝတ္ထုအမည်ကို ထည့်သွင်းပေးပါ');
                return;
            }
            if (!content) {
                window.showToast('သိမ်းဆည်းမည့် ဝတ္ထုစာသား မရှိသေးပါ');
                return;
            }

            var novels = getLibraryNovels();
            var targetNovel = novels.find(function(n) { return n.id === selectedId || n.title.toLowerCase() === title.toLowerCase(); });

            var newChapter = {
                id: 'ch_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                label: label || ('အခန်း (' + (targetNovel ? targetNovel.chapters.length + 1 : 1) + ')'),
                content: content,
                timestamp: Date.now()
            };

            if (targetNovel) {
                targetNovel.title = title;
                if (tempUploadedCover) targetNovel.cover = tempUploadedCover;
                targetNovel.updatedAt = Date.now();
                targetNovel.chapters.unshift(newChapter);
                novels = [targetNovel].concat(novels.filter(function(n) { return n.id !== targetNovel.id; }));
            } else {
                var newNovel = {
                    id: 'nov_' + Date.now(),
                    title: title,
                    cover: tempUploadedCover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80',
                    updatedAt: Date.now(),
                    chapters: [newChapter]
                };
                novels.unshift(newNovel);
            }

            saveLibraryNovels(novels);
            window.toggleModal('saveChapterModal');
            window.showToast('"' + title + ' - ' + newChapter.label + '" ကို SQL Library ထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
        };

        // ================= LIBRARY CARDS, CHAPTER LIST & READER MODAL =================
        window.renderLibraryCards = function() {
            var container = document.getElementById('libraryCardsContainer');
            if (!container) return;
            var novels = getLibraryNovels();

            if (novels.length === 0) {
                container.innerHTML = '<div class="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">သိမ်းဆည်းထားသော ဝတ္ထုမရှိသေးပါ။ "+ အခန်းသစ်ထည့်ရန်" ကိုနှိပ်၍ စတင်သိမ်းဆည်းနိုင်ပါသည်။</div>';
                return;
            }

            container.innerHTML = novels.map(function(novel) {
                var chapters = novel.chapters || [];
                var recentChapters = chapters.slice(0, 3);
                var coverSrc = novel.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80';

                var chRowsHtml = recentChapters.map(function(ch) {
                    return '<div onclick="window.openChapterReaderModal(\'' + novel.id + '\', \'' + ch.id + '\')" class="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg hover:bg-orange-500/10 cursor-pointer transition">' +
                        '<span class="xianxia-chapter-text text-xs sm:text-sm font-semibold truncate">• ' + escapeHtml(ch.label) + '</span>' +
                        '<span class="text-[11px] text-slate-400 shrink-0">' + formatTimeAgo(ch.timestamp) + '</span>' +
                    '</div>';
                }).join('');

                return '<div class="xianxia-card p-3.5 sm:p-4 shadow-lg flex gap-3.5 items-start">' +
                    '<img onclick="window.openNovelChaptersListModal(\'' + novel.id + '\')" src="' + escapeHtml(coverSrc) + '" alt="Cover" class="w-20 h-28 sm:w-24 sm:h-32 object-cover rounded-xl border border-slate-700/70 shrink-0 cursor-pointer" style="width: 84px; height: 116px; object-fit: cover;">' +
                    '<div class="flex-1 min-w-0 flex flex-col gap-1.5">' +
                        '<div class="flex items-start justify-between gap-2">' +
                            '<h3 onclick="window.openNovelChaptersListModal(\'' + novel.id + '\')" class="font-bold text-base sm:text-lg leading-snug cursor-pointer hover:text-[#ff7a00] transition truncate">' + escapeHtml(novel.title) + '</h3>' +
                            '<button type="button" onclick="window.deleteNovelSeries(\'' + novel.id + '\')" class="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[11px] font-bold shrink-0" title="ဝတ္ထုတစ်တွဲလုံး ဖျက်မည်">🗑</button>' +
                        '</div>' +
                        '<div class="text-xs text-slate-400">စုစုပေါင်း ' + chapters.length + ' ခန်း • ' + formatTimeAgo(novel.updatedAt) + '</div>' +
                        '<div class="mt-1 flex flex-col gap-0.5">' + chRowsHtml + '</div>' +
                        '<div class="pt-1.5 flex items-center justify-between">' +
                            '<button type="button" onclick="window.openNovelChaptersListModal(\'' + novel.id + '\')" class="text-xs font-semibold text-[#ff7a00] hover:underline" style="background: transparent; border: none; color: #ff7a00;">အခန်းအားလုံးကြည့်ရန် (' + chapters.length + ') →</button>' +
                            '<button type="button" onclick="window.openWordExportModal(\'' + novel.id + '\')" class="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 text-[11px] font-semibold">📄 .DOC</button>' +
                        '</div>' +
                    '</div>' +
                '</div>';
            }).join('');
        };

        window.deleteNovelSeries = function(novelId) {
            var novels = getLibraryNovels();
            var found = novels.find(function(n) { return n.id === novelId; });
            window.askConfirmModal('"' + (found ? found.title : '') + '" ဝတ္ထုတစ်တွဲလုံးနှင့် အခန်းအားလုံးကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                var filtered = novels.filter(function(n) { return n.id !== novelId; });
                saveLibraryNovels(filtered);
                window.showToast('ဝတ္ထုတွဲကို ဖျက်လိုက်ပါပြီ');
            });
        };

        window.openNovelChaptersListModal = function(novelId) {
            activeChapterListNovelId = novelId;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === novelId; });
            if (!novel) return;

            document.getElementById('chapterListModalTitle').textContent = novel.title;
            document.getElementById('chapterListModalCover').src = novel.cover || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80';
            document.getElementById('chapterListModalCount').textContent = 'စုစုပေါင်း ' + (novel.chapters ? novel.chapters.length : 0) + ' ခန်း';
            document.getElementById('editNovelTitleInput').value = novel.title;
            document.getElementById('editNovelCoverUrlInput').value = novel.cover || '';

            var editBox = document.getElementById('editNovelMetaBox');
            if (editBox) { editBox.classList.add('hidden'); editBox.classList.remove('flex'); }

            window.renderNovelChaptersListItems();
            var modal = document.getElementById('novelChaptersListModal');
            if (modal && modal.classList.contains('hidden')) window.toggleModal('novelChaptersListModal');
        };

        window.renderNovelChaptersListItems = function() {
            var container = document.getElementById('novelChaptersListItems');
            if (!container || !activeChapterListNovelId) return;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === activeChapterListNovelId; });
            if (!novel) return;

            var chapters = (novel.chapters || []).slice();
            if (chapterListSortAscending) chapters.reverse();

            if (chapters.length === 0) {
                container.innerHTML = '<div class="p-6 text-center text-xs text-slate-400">ဤဝတ္ထုတွဲတွင် အခန်းမရှိသေးပါ</div>';
                return;
            }

            container.innerHTML = chapters.map(function(ch, idx) {
                return '<div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-[#ff7a00]/50 flex items-center justify-between gap-2">' +
                    '<div onclick="window.openChapterReaderModal(\'' + novel.id + '\', \'' + ch.id + '\')" class="min-w-0 flex-1 cursor-pointer">' +
                        '<div class="text-xs sm:text-sm font-bold text-amber-400 truncate">' + (idx + 1) + '. ' + escapeHtml(ch.label) + '</div>' +
                        '<div class="text-[11px] text-slate-400 truncate mt-0.5">' + escapeHtml(ch.content.slice(0, 70)) + '...</div>' +
                    '</div>' +
                    '<div class="flex items-center gap-1.5 shrink-0">' +
                        '<button type="button" onclick="window.openChapterReaderModal(\'' + novel.id + '\', \'' + ch.id + '\')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium">ဖတ်ရန်</button>' +
                        '<button type="button" onclick="window.deleteChapterFromList(\'' + novel.id + '\', \'' + ch.id + '\')" class="px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 text-xs font-bold">✕</button>' +
                    '</div>' +
                '</div>';
            }).join('');
        };

        window.toggleChapterListSortOrder = function() {
            chapterListSortAscending = !chapterListSortAscending;
            window.renderNovelChaptersListItems();
            window.showToast(chapterListSortAscending ? 'အခန်းအဟောင်းမှ အသစ်သို့ စီပြီးပါပြီ' : 'အခန်းအသစ်မှ အဟောင်းသို့ စီပြီးပါပြီ');
        };

        window.toggleEditNovelMetaBox = function() {
            var box = document.getElementById('editNovelMetaBox');
            if (!box) return;
            if (box.classList.contains('hidden')) {
                box.classList.remove('hidden');
                box.classList.add('flex');
            } else {
                box.classList.add('hidden');
                box.classList.remove('flex');
            }
        };

        window.handleEditNovelCoverFile = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            compressImageDataUrl(file, 320, 440, function(dataUrl) {
                document.getElementById('editNovelCoverUrlInput').value = dataUrl;
                window.showToast('ပုံအသစ်ကို ပြင်ဆင်ပြီးပါပြီ၊ "သိမ်းမည်" ကို နှိပ်ပါ');
            });
        };

        window.saveEditedNovelMeta = function() {
            if (!activeChapterListNovelId) return;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === activeChapterListNovelId; });
            if (!novel) return;
            var newTitle = document.getElementById('editNovelTitleInput').value.trim();
            var newCover = document.getElementById('editNovelCoverUrlInput').value.trim();
            if (newTitle) novel.title = newTitle;
            if (newCover) novel.cover = newCover;
            saveLibraryNovels(novels);
            window.openNovelChaptersListModal(novel.id);
            window.showToast('ဝတ္ထုအချက်အလက်များ ပြင်ဆင်သိမ်းဆည်းပြီးပါပြီ');
        };

        window.openSaveModalForCurrentNovel = function() {
            var listModal = document.getElementById('novelChaptersListModal');
            if (listModal && !listModal.classList.contains('hidden')) {
                window.toggleModal('novelChaptersListModal');
            }
            window.openSaveChapterModal(activeChapterListNovelId);
        };

        window.deleteChapterFromList = function(novelId, chapterId) {
            window.askConfirmModal('ဤအခန်းကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                var novels = getLibraryNovels();
                var novel = novels.find(function(n) { return n.id === novelId; });
                if (!novel) return;
                novel.chapters = (novel.chapters || []).filter(function(c) { return c.id !== chapterId; });
                saveLibraryNovels(novels);
                document.getElementById('chapterListModalCount').textContent = 'စုစုပေါင်း ' + novel.chapters.length + ' ခန်း';
                window.renderNovelChaptersListItems();
                window.showToast('အခန်းကို ဖျက်လိုက်ပါပြီ');
            });
        };

        // ================= CHAPTER READER / EDITOR MODAL =================
        window.openChapterReaderModal = function(novelId, chapterId) {
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === novelId; });
            if (!novel) return;
            var chIdx = (novel.chapters || []).findIndex(function(c) { return c.id === chapterId; });
            if (chIdx === -1) return;

            activeEditingNovelId = novelId;
            activeEditingChapterId = chapterId;
            var ch = novel.chapters[chIdx];

            var listModal = document.getElementById('novelChaptersListModal');
            if (listModal && !listModal.classList.contains('hidden')) {
                window.toggleModal('novelChaptersListModal');
            }

            document.getElementById('modalNovelTitle').textContent = novel.title;
            document.getElementById('modalChapterLabelInput').value = ch.label;
            var area = document.getElementById('modalChapterContentTextarea');
            area.value = ch.content;
            area.readOnly = true;
            area.style.fontSize = currentFontSize + 'px';

            document.getElementById('modalEditStatusHint').textContent = 'ဖတ်ရှုနေသည့်ပုံစံ (ပြင်ဆင်လိုပါက Edit ခလုတ်ကိုနှိပ်ပြီး Save လုပ်ပါ)';
            document.getElementById('modalCharCount').textContent = ch.content.length.toLocaleString() + ' စာလုံး';
            document.getElementById('modalChapterPositionBadge').textContent = '(' + (chIdx + 1) + '/' + novel.chapters.length + ')';

            var prevBtn = document.getElementById('prevChapterBtn');
            var nextBtn = document.getElementById('nextChapterBtn');
            if (prevBtn) prevBtn.disabled = (chIdx >= novel.chapters.length - 1);
            if (nextBtn) nextBtn.disabled = (chIdx <= 0);

            var readerModal = document.getElementById('chapterEditorModal');
            if (readerModal && readerModal.classList.contains('hidden')) {
                window.toggleModal('chapterEditorModal');
            }
        };

        window.navigateModalChapter = function(direction) {
            if (!activeEditingNovelId || !activeEditingChapterId) return;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === activeEditingNovelId; });
            if (!novel) return;
            var idx = novel.chapters.findIndex(function(c) { return c.id === activeEditingChapterId; });
            if (idx === -1) return;

            var targetIdx = direction === 'next' ? (idx - 1) : (idx + 1);
            if (targetIdx >= 0 && targetIdx < novel.chapters.length) {
                window.openChapterReaderModal(novel.id, novel.chapters[targetIdx].id);
            }
        };

        window.openChapterListFromReader = function() {
            var readerModal = document.getElementById('chapterEditorModal');
            if (readerModal && !readerModal.classList.contains('hidden')) {
                window.toggleModal('chapterEditorModal');
            }
            if (activeEditingNovelId) {
                window.openNovelChaptersListModal(activeEditingNovelId);
            }
        };

        window.enableModalEditing = function() {
            var area = document.getElementById('modalChapterContentTextarea');
            if (!area) return;
            area.readOnly = false;
            area.focus();
            document.getElementById('modalEditStatusHint').textContent = '✎ ပြင်ဆင်နေသည့်ပုံစံ (ပြင်ဆင်ပြီးပါက Save ခလုတ်ကိုနှိပ်၍ သိမ်းပါ)';
            window.showToast('စာသားပြင်ဆင်ခွင့် ဖွင့်လိုက်ပါပြီ');
        };

        window.saveEditedChapter = function() {
            if (!activeEditingNovelId || !activeEditingChapterId) return;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === activeEditingNovelId; });
            if (!novel) return;
            var ch = novel.chapters.find(function(c) { return c.id === activeEditingChapterId; });
            if (!ch) return;

            var newLabel = document.getElementById('modalChapterLabelInput').value.trim();
            var newContent = document.getElementById('modalChapterContentTextarea').value;
            if (newLabel) ch.label = newLabel;
            ch.content = newContent;
            novel.updatedAt = Date.now();

            var area = document.getElementById('modalChapterContentTextarea');
            if (area) area.readOnly = true;
            document.getElementById('modalEditStatusHint').textContent = '✓ သိမ်းဆည်းပြီးပါပြီ';

            saveLibraryNovels(novels);
            window.showToast('ပြင်ဆင်ထားသော အခန်းကို SQL Library ထဲသို့ သိမ်းဆည်းပြီးပါပြီ');
        };

        window.deleteCurrentModalChapter = function() {
            if (!activeEditingNovelId || !activeEditingChapterId) return;
            window.askConfirmModal('ဤအခန်းကို ဖျက်ပစ်ရန် သေချာပါသလား?', function() {
                var novels = getLibraryNovels();
                var novel = novels.find(function(n) { return n.id === activeEditingNovelId; });
                if (!novel) return;
                novel.chapters = novel.chapters.filter(function(c) { return c.id !== activeEditingChapterId; });
                saveLibraryNovels(novels);
                window.toggleModal('chapterEditorModal');
                window.showToast('အခန်းကို ဖျက်လိုက်ပါပြီ');
            });
        };

        window.copyModalChapterText = function() {
            var area = document.getElementById('modalChapterContentTextarea');
            var label = document.getElementById('modalChapterLabelInput').value.trim();
            if (!area) return;
            var full = (label ? (label + '\n\n') : '') + area.value;
            copyStringToClipboard(full, 'အခန်းစာသားကို Copy ကူးပြီးပါပြီ');
        };

        window.sendModalChapterToHome = function() {
            var area = document.getElementById('modalChapterContentTextarea');
            var label = document.getElementById('modalChapterLabelInput').value.trim();
            var homeOut = document.getElementById('translatedText');
            if (homeOut && area) {
                homeOut.value = (label ? (label + '\n\n') : '') + area.value;
                window.updateCharCount();
                window.saveWorkspaceDraft();
            }
            window.toggleModal('chapterEditorModal');
            window.switchTab('home');
            window.showToast('Home ဘာသာပြန်အကွက်ထဲသို့ ပို့ဆောင်ပြီးပါပြီ');
        };

        window.toggleReaderPaperMode = function() {
            var area = document.getElementById('modalChapterContentTextarea');
            if (!area) return;
            readerSepiaEnabled = !readerSepiaEnabled;
            if (readerSepiaEnabled) area.classList.add('reader-sepia');
            else area.classList.remove('reader-sepia');
        };

        window.toggleModalReplaceBar = function() {
            var bar = document.getElementById('modalReplaceBar');
            if (!bar) return;
            if (bar.classList.contains('hidden')) {
                bar.classList.remove('hidden');
                bar.classList.add('flex');
                window.enableModalEditing();
            } else {
                bar.classList.add('hidden');
                bar.classList.remove('flex');
            }
        };

        // ================= SEARCH & HISTORY VIEWS =================
        window.renderSearchResults = function() {
            var container = document.getElementById('searchResultsContainer');
            var q = (document.getElementById('searchInput') ? document.getElementById('searchInput').value : '').trim().toLowerCase();
            if (!container) return;

            var novels = getLibraryNovels();
            if (!q) {
                container.innerHTML = '<div class="text-xs text-slate-400 text-center py-8">ရှာဖွေလိုသော ဝတ္ထုအမည်၊ အခန်းနံပါတ် သို့မဟုတ် ဇာတ်ကောင်အမည်ကို ရိုက်ထည့်ပါ</div>';
                return;
            }

            var results = [];
            novels.forEach(function(n) {
                (n.chapters || []).forEach(function(ch) {
                    if (n.title.toLowerCase().indexOf(q) !== -1 || ch.label.toLowerCase().indexOf(q) !== -1 || ch.content.toLowerCase().indexOf(q) !== -1) {
                        results.push({ novel: n, chapter: ch });
                    }
                });
            });

            if (results.length === 0) {
                container.innerHTML = '<div class="text-xs text-slate-400 text-center py-8">"' + escapeHtml(q) + '" နှင့် ကိုက်ညီသော ရလဒ် မတွေ့ပါ</div>';
                return;
            }

            container.innerHTML = results.slice(0, 50).map(function(item) {
                return '<div onclick="window.openChapterReaderModal(\'' + item.novel.id + '\', \'' + item.chapter.id + '\')" class="p-3.5 rounded-2xl bg-[#18191c] border border-[#32353b] hover:border-[#ff7a00] cursor-pointer transition">' +
                    '<div class="text-xs text-slate-400">' + escapeHtml(item.novel.title) + '</div>' +
                    '<div class="text-sm font-bold text-[#ff7a00] mt-0.5">' + escapeHtml(item.chapter.label) + '</div>' +
                    '<div class="text-xs text-slate-300 mt-1 line-clamp-2">' + escapeHtml(item.chapter.content.slice(0, 120)) + '...</div>' +
                '</div>';
            }).join('');
        };

        window.renderHistoryList = function() {
            var container = document.getElementById('historyListContainer');
            if (!container) return;
            var novels = getLibraryNovels();
            var allChapters = [];

            novels.forEach(function(n) {
                (n.chapters || []).forEach(function(ch) {
                    allChapters.push({ novel: n, chapter: ch });
                });
            });

            allChapters.sort(function(a, b) {
                return (b.chapter.timestamp || 0) - (a.chapter.timestamp || 0);
            });

            if (allChapters.length === 0) {
                container.innerHTML = '<div class="text-xs text-slate-400 text-center py-8">သိမ်းဆည်းထားသော မှတ်တမ်း မရှိသေးပါ</div>';
                return;
            }

            container.innerHTML = allChapters.slice(0, 60).map(function(item) {
                return '<div onclick="window.openChapterReaderModal(\'' + item.novel.id + '\', \'' + item.chapter.id + '\')" class="p-3.5 rounded-xl bg-[#18191c] border border-[#32353b] hover:border-emerald-500/50 flex items-center justify-between gap-2 cursor-pointer transition">' +
                    '<div class="min-w-0 flex-1">' +
                        '<div class="text-xs font-bold text-white truncate">' + escapeHtml(item.novel.title) + '</div>' +
                        '<div class="text-xs text-amber-400 font-semibold truncate mt-0.5">' + escapeHtml(item.chapter.label) + '</div>' +
                    '</div>' +
                    '<div class="text-right shrink-0">' +
                        '<div class="text-[11px] text-slate-400">' + formatTimeAgo(item.chapter.timestamp) + '</div>' +
                        '<div class="text-[10px] text-emerald-400 mt-0.5">' + item.chapter.content.length.toLocaleString() + ' စာလုံး</div>' +
                    '</div>' +
                '</div>';
            }).join('');
        };

        // ================= MICROSOFT WORD (.DOC) & .TXT EXPORTER =================
        window.openWordExportModal = function(presetNovelId) {
            window.populateWordExportDropdowns(presetNovelId);
            var modal = document.getElementById('wordExportModal');
            if (modal && modal.classList.contains('hidden')) {
                window.toggleModal('wordExportModal');
            }
        };

        window.populateWordExportDropdowns = function(presetNovelId) {
            var novels = getLibraryNovels();
            ['profile', 'modal'].forEach(function(prefix) {
                var sel = document.getElementById(prefix + 'WordNovelSelect');
                if (!sel) return;
                var prevVal = presetNovelId || sel.value;
                sel.innerHTML = '';
                novels.forEach(function(n) {
                    var opt = document.createElement('option');
                    opt.value = n.id;
                    opt.textContent = n.title + ' (' + (n.chapters ? n.chapters.length : 0) + ' ခန်း)';
                    sel.appendChild(opt);
                });
                if (prevVal && novels.some(function(n) { return n.id === prevVal; })) {
                    sel.value = prevVal;
                }
                window.syncWordExporterUI(prefix);
            });
        };

        window.syncWordExporterUI = function(prefix) {
            var novelSel = document.getElementById(prefix + 'WordNovelSelect');
            var batchSel = document.getElementById(prefix + 'WordBatchSelect');
            if (!novelSel || !batchSel) return;

            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === novelSel.value; }) || novels[0];
            var totalCh = novel && novel.chapters ? novel.chapters.length : 0;
            var step = wordPresetStep[prefix] || 15;

            batchSel.innerHTML = '';
            if (totalCh === 0) {
                var opt = document.createElement('option');
                opt.value = '1-1';
                opt.textContent = 'အခန်းမရှိသေးပါ';
                batchSel.appendChild(opt);
                return;
            }

            for (var start = 1; start <= totalCh; start += step) {
                var end = Math.min(totalCh, start + step - 1);
                var o = document.createElement('option');
                o.value = start + '-' + end;
                o.textContent = step === 1
                    ? ('အခန်း (' + start + ') - ' + (novel.chapters[totalCh - start] ? novel.chapters[totalCh - start].label : ''))
                    : ('အခန်း ' + start + ' မှ ' + end + ' အထိ (' + (end - start + 1) + ' ခန်းတွဲ)');
                batchSel.appendChild(o);
            }

            window.onSelectWordBatch(prefix, batchSel.value);
        };

        window.setWordPresetMode = function(prefix, stepSize) {
            wordPresetStep[prefix] = stepSize;
            window.syncWordExporterUI(prefix);
        };

        window.onSelectWordBatch = function(prefix, rangeStr) {
            var parts = String(rangeStr || '1-15').split('-');
            var s = parseInt(parts[0], 10) || 1;
            var e = parseInt(parts[1], 10) || s;
            var startInp = document.getElementById(prefix + 'WordStartCh');
            var endInp = document.getElementById(prefix + 'WordEndCh');
            if (startInp) startInp.value = s;
            if (endInp) endInp.value = e;
            window.onChangeWordRangeInput(prefix);
        };

        window.onChangeWordRangeInput = function(prefix) {
            var startInp = document.getElementById(prefix + 'WordStartCh');
            var endInp = document.getElementById(prefix + 'WordEndCh');
            var info = document.getElementById(prefix + 'WordSelectionInfo');
            var s = parseInt(startInp ? startInp.value : 1, 10) || 1;
            var e = parseInt(endInp ? endInp.value : s, 10) || s;
            if (e < s) e = s;
            if (info) info.textContent = 'အခန်း ' + s + ' မှ ' + e + ' အထိ (' + (e - s + 1) + ' ခန်း) ထုတ်ယူပါမည်';
        };

        function buildCleanWordHtmlDocument(chaptersList) {
            var bodyBlocks = chaptersList.map(function(ch) {
                var cleanLabel = String(ch.label || '')
                    .replace(/Vol\.?\s*\d+\s*/gi, '')
                    .trim();
                var paras = String(ch.content || '').split(/\n+/).map(function(p) {
                    var t = p.trim();
                    return t ? ('<p style="font-family: Pyidaungsu, Padauk, Myanmar3, serif; font-size: 13pt; line-height: 1.9; margin: 0 0 10pt 0; text-align: justify;">' + escapeHtml(t) + '</p>') : '';
                }).join('');

                return '<div style="page-break-after: always;">' +
                    '<h2 style="font-family: Pyidaungsu, Padauk, Myanmar3, serif; font-size: 15pt; font-weight: bold; margin: 0 0 14pt 0;">' + escapeHtml(cleanLabel) + '</h2>' +
                    paras +
                '</div>';
            }).join('');

            return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
                '<head><meta charset="utf-8"><title>NovelFlow Word Document</title></head>' +
                '<body style="font-family: Pyidaungsu, Padauk, Myanmar3, serif;">' + bodyBlocks + '</body></html>';
        }

        function sanitizeDownloadFileName(rawName, fallback) {
            var cleaned = String(rawName || '')
                .replace(/^[#*=\-\s]+/, '')
                .replace(/[\\/:*?"<>|\r\n\t]+/g, ' ')
                .replace(/\s+/g, ' ')
                .replace(/^[.\s]+|[.\s]+$/g, '')
                .slice(0, 80)
                .trim();
            return cleaned || (fallback || 'Novel_Chapter');
        }

        function extractChapterTitleForFileName(translatedText, fallback) {
            var lines = String(translatedText || '').split(/\r?\n/).map(function(l) { return l.trim(); }).filter(Boolean);
            var firstLine = lines.length > 0 ? lines[0] : '';
            if (firstLine && firstLine.length <= 85) {
                return sanitizeDownloadFileName(firstLine, fallback || 'Chapter');
            }
            // Fallback to sourceText first line or URL chapter number if first translated line is a long paragraph
            var srcEl = document.getElementById('sourceText');
            var urlEl = document.getElementById('novelUrl');
            var srcText = srcEl ? srcEl.value.trim() : '';
            var srcFirstLine = srcText ? srcText.split(/\r?\n/)[0].trim() : '';
            if (srcFirstLine && srcFirstLine.length <= 85) {
                return sanitizeDownloadFileName(srcFirstLine, fallback || 'Chapter');
            }
            var detectedNum = extractChapterNumberFromSource(firstLine, urlEl ? urlEl.value : '', srcText);
            if (detectedNum !== null) return 'Chapter_' + detectedNum;
            return sanitizeDownloadFileName(firstLine.slice(0, 60), fallback || 'Chapter');
        }

        window.downloadWordDocument = function(prefix) {
            var novelSel = document.getElementById(prefix + 'WordNovelSelect');
            var startInp = document.getElementById(prefix + 'WordStartCh');
            var endInp = document.getElementById(prefix + 'WordEndCh');

            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === (novelSel ? novelSel.value : ''); }) || novels[0];
            if (!novel || !novel.chapters || novel.chapters.length === 0) {
                window.showToast('ထုတ်ယူရန် ဝတ္ထုအခန်း မရှိသေးပါ');
                return;
            }

            var chronological = novel.chapters.slice().reverse();
            var s = Math.max(1, parseInt(startInp ? startInp.value : 1, 10) || 1);
            var e = Math.min(chronological.length, parseInt(endInp ? endInp.value : s, 10) || s);
            if (e < s) e = s;

            var selectedChapters = chronological.slice(s - 1, e);
            var docHtml = buildCleanWordHtmlDocument(selectedChapters);
            var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });

            var baseName = '';
            if (selectedChapters.length === 1) {
                baseName = sanitizeDownloadFileName(selectedChapters[0].label || ((novel.title || 'Novel') + ' - Chapter ' + s), 'Chapter_' + s);
            } else {
                var firstLbl = sanitizeDownloadFileName(selectedChapters[0].label || ('Ch ' + s), 'Ch ' + s).slice(0, 28);
                var lastLbl = sanitizeDownloadFileName(selectedChapters[selectedChapters.length - 1].label || ('Ch ' + e), 'Ch ' + e).slice(0, 28);
                var novelPart = sanitizeDownloadFileName(novel.title || '', '').slice(0, 35);
                baseName = sanitizeDownloadFileName(
                    (novelPart ? (novelPart + ' - ') : '') + firstLbl + ' မှ ' + lastLbl,
                    'Chapters_' + s + '_to_' + e
                );
            }
            var fileName = baseName + '.doc';

            triggerMobileSafeDownload(blob, fileName, 'application/msword');
            if (prefix === 'modal') window.toggleModal('wordExportModal');
            window.showToast('Microsoft Word (' + fileName + ') ဖိုင်ထုတ်ယူပြီးပါပြီ');
        };

        window.exportHomeTranslatedWord = function() {
            var text = (document.getElementById('translatedText') ? document.getElementById('translatedText').value : '').trim();
            if (!text) {
                window.showToast('Word ဖိုင်ထုတ်ရန် ဘာသာပြန်စာသား မရှိသေးပါ');
                return;
            }
            var lines = text.split(/\n+/);
            var title = lines[0].trim();
            var body = lines.slice(1).join('\n\n') || text;
            var docHtml = buildCleanWordHtmlDocument([{ label: title, content: body }]);
            var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
            var fileName = extractChapterTitleForFileName(text, 'Chapter') + '.doc';
            triggerMobileSafeDownload(blob, fileName, 'application/msword');
            window.showToast('Microsoft Word (' + fileName + ') ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        window.exportHomeTranslatedTxt = function() {
            var text = (document.getElementById('translatedText') ? document.getElementById('translatedText').value : '').trim();
            if (!text) {
                window.showToast('.TXT ဖိုင်ထုတ်ရန် ဘာသာပြန်စာသား မရှိသေးပါ');
                return;
            }
            var blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
            var fileName = extractChapterTitleForFileName(text, 'Chapter') + '.txt';
            triggerMobileSafeDownload(blob, fileName, 'text/plain');
            window.showToast('.TXT (' + fileName + ') ဖိုင်ထုတ်ယူပြီးပါပြီ');
        };

        window.exportSingleModalChapterWord = function() {
            var label = document.getElementById('modalChapterLabelInput').value.trim();
            var content = document.getElementById('modalChapterContentTextarea').value;
            var docHtml = buildCleanWordHtmlDocument([{ label: label, content: content }]);
            var blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
            var fileName = sanitizeDownloadFileName(label, 'Chapter') + '.doc';
            triggerMobileSafeDownload(blob, fileName, 'application/msword');
            window.showToast('Microsoft Word (' + fileName + ') ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        window.exportSingleModalChapterTxt = function() {
            var label = document.getElementById('modalChapterLabelInput').value.trim();
            var content = document.getElementById('modalChapterContentTextarea').value;
            var blob = new Blob([label + '\n\n' + content], { type: 'text/plain;charset=utf-8;' });
            var fileName = sanitizeDownloadFileName(label, 'Chapter') + '.txt';
            triggerMobileSafeDownload(blob, fileName, 'text/plain');
            window.showToast('.TXT (' + fileName + ') ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        window.exportNovelAsTxt = function() {
            if (!activeChapterListNovelId) return;
            var novels = getLibraryNovels();
            var novel = novels.find(function(n) { return n.id === activeChapterListNovelId; });
            if (!novel) return;
            var chronological = (novel.chapters || []).slice().reverse();
            var fullTxt = chronological.map(function(c) {
                return c.label + '\n\n' + c.content;
            }).join('\n\n====================================\n\n');
            var blob = new Blob([novel.title + '\n\n' + fullTxt], { type: 'text/plain;charset=utf-8;' });
            var fileName = sanitizeDownloadFileName(novel.title, 'Novel') + '_Full.txt';
            triggerMobileSafeDownload(blob, fileName, 'text/plain');
            window.showToast('ဝတ္ထုတစ်အုပ်လုံးကို (' + fileName + ') ဖိုင်ထုတ်ပြီးပါပြီ');
        };

        // ================= MOBILE SAFE FILE DOWNLOAD HELPER =================
        window.onAndroidDownloadComplete = function(success, fileName, detailMsg) {
            if (success) {
                window.showToast('✓ ဖုန်း Downloads/NovelFlow ထဲသို့ သိမ်းပြီးပါပြီ: ' + (fileName || ''));
            } else {
                window.showToast('ဖိုင်သိမ်းဆည်းရာတွင် အဆင်မပြေပါ: ' + (detailMsg || 'Error'));
            }
        };

        function triggerMobileSafeDownload(blob, filename, mimeType) {
            var extMatch = String(filename || '').match(/(\.[a-zA-Z0-9]{1,8})$/);
            var ext = extMatch ? extMatch[1] : '';
            var basePart = ext ? String(filename).slice(0, -ext.length) : String(filename || '');
            var safeFilename = sanitizeDownloadFileName(basePart, 'NovelFlow_File') + ext;
            var resolvedMime = mimeType || (blob && blob.type) || 'application/octet-stream';

            // Native Android APK Direct Download Path (Saves directly to Phone Downloads/NovelFlow/)
            if (window.AndroidBridge && typeof window.AndroidBridge.saveBase64File === 'function') {
                try {
                    var reader = new FileReader();
                    reader.onloadend = function() {
                        try {
                            var dataUrl = String(reader.result || '');
                            var commaIdx = dataUrl.indexOf(',');
                            var base64Payload = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;
                            window.AndroidBridge.saveBase64File(base64Payload, safeFilename, resolvedMime);
                        } catch (bridgeErr) {
                            window.showToast('Android ဖိုင်သိမ်းဆည်းမှု မအောင်မြင်ပါ: ' + (bridgeErr.message || ''));
                        }
                    };
                    reader.readAsDataURL(blob);

                    var barApk = document.getElementById('mobileDownloadBar');
                    var nameElApk = document.getElementById('mobileDownloadFileName');
                    var linkElApk = document.getElementById('mobileDirectDownloadLink');
                    if (barApk && nameElApk && linkElApk) {
                        nameElApk.textContent = safeFilename + ' (Downloads/NovelFlow)';
                        linkElApk.removeAttribute('download');
                        linkElApk.href = 'javascript:void(0)';
                        linkElApk.onclick = function(ev) {
                            ev.preventDefault();
                            if (window.AndroidBridge && typeof window.AndroidBridge.openLastDownloadedFile === 'function') {
                                window.AndroidBridge.openLastDownloadedFile();
                            }
                        };
                        linkElApk.textContent = '📂 ဖိုင်ဖွင့်ကြည့်မည် (Open)';
                        barApk.classList.remove('hidden');
                        if (mobileDownloadBarTimer) clearTimeout(mobileDownloadBarTimer);
                        mobileDownloadBarTimer = setTimeout(function() {
                            barApk.classList.add('hidden');
                        }, 20000);
                    }
                    return;
                } catch (apkErr) {}
            }

            var prevUrl = lastGeneratedBlobUrl;
            var url = URL.createObjectURL(blob);
            lastGeneratedBlobUrl = url;
            if (prevUrl) {
                setTimeout(function() {
                    try { URL.revokeObjectURL(prevUrl); } catch (e) {}
                }, 60000);
            }

            try {
                lastGeneratedFileObj = new File([blob], safeFilename, { type: resolvedMime });
            } catch (e) {
                lastGeneratedFileObj = null;
            }

            var a = document.createElement('a');
            a.href = url;
            a.download = safeFilename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            var bar = document.getElementById('mobileDownloadBar');
            var nameEl = document.getElementById('mobileDownloadFileName');
            var linkEl = document.getElementById('mobileDirectDownloadLink');
            if (bar && nameEl && linkEl) {
                nameEl.textContent = safeFilename;
                linkEl.onclick = null;
                linkEl.href = url;
                linkEl.download = safeFilename;
                bar.classList.remove('hidden');
                if (mobileDownloadBarTimer) clearTimeout(mobileDownloadBarTimer);
                mobileDownloadBarTimer = setTimeout(function() {
                    bar.classList.add('hidden');
                }, 20000);
            }
        }

        window.closeMobileDownloadBar = function() {
            var bar = document.getElementById('mobileDownloadBar');
            if (bar) bar.classList.add('hidden');
        };

        window.shareLastDownloadedFile = async function() {
            if (window.AndroidBridge && typeof window.AndroidBridge.shareLastDownloadedFile === 'function') {
                window.AndroidBridge.shareLastDownloadedFile();
                return;
            }
            if (navigator.share && lastGeneratedFileObj) {
                try {
                    await navigator.share({
                        files: [lastGeneratedFileObj],
                        title: lastGeneratedFileObj.name
                    });
                    return;
                } catch (e) {
                    if (e && e.name === 'AbortError') return;
                }
            }
            var linkEl = document.getElementById('mobileDirectDownloadLink');
            if (linkEl) linkEl.click();
        };

        // ================= TEXT FORMATTING, WORKSPACE & UI UTILITIES =================
        window.pasteIntoSourceBox = async function() {
            var srcBox = document.getElementById('sourceText');
            if (!srcBox) return;
            try {
                var txt = await navigator.clipboard.readText();
                if (txt) {
                    var looksLikeSiteCopy = /<html|<body|<div|wuxiaspot|fanmtl|prev\s*chapter|next\s*chapter/i.test(txt);
                    if (looksLikeSiteCopy) {
                        applySmartCleanedContentToSource(txt);
                    } else {
                        srcBox.value = txt;
                        window.updateCharCount();
                        window.saveWorkspaceDraft();
                        window.showToast('Clipboard မှ စာသားကို Paste ချပြီးပါပြီ');
                    }
                }
            } catch (e) {
                srcBox.focus();
                window.showToast('အကွက်ထဲတွင် ဖိနှိပ်၍ Paste ချပေးပါ');
            }
        };

        window.handleSourceTxtUpload = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function(e) {
                var raw = String(e.target.result || '');
                var lowerName = (file.name || '').toLowerCase();
                if (lowerName.endsWith('.html') || lowerName.endsWith('.htm') || lowerName.endsWith('.mhtml') || /<html|<body|Content-Type:\s*multipart/i.test(raw)) {
                    var parsed = cleanExtractedNovelHtml(raw);
                    var fullOutput = (parsed.title ? (parsed.title + '\n\n') : '') + (parsed.text || raw);
                    var srcBox = document.getElementById('sourceText');
                    if (srcBox) srcBox.value = fullOutput.trim();
                    window.updateCharCount();
                    window.saveWorkspaceDraft();
                    window.addChapterToExtractedVault(parsed.title || file.name, '', fullOutput.trim());
                    window.showToast('"' + file.name + '" မှ ဝတ္ထုစာသားသီးသန့် ဆွဲထုတ်ပြီး သိမ်းဆည်းပြီးပါပြီ');
                } else {
                    var srcBox2 = document.getElementById('sourceText');
                    if (srcBox2) {
                        srcBox2.value = raw;
                        window.updateCharCount();
                        window.saveWorkspaceDraft();
                        window.showToast('"' + file.name + '" ဖိုင်ကို ဖွင့်ပြီးပါပြီ');
                    }
                }
            };
            reader.readAsText(file, 'UTF-8');
            event.target.value = '';
        };

        window.cleanCurrentSourceBox = function() {
            var srcBox = document.getElementById('sourceText');
            if (!srcBox || !srcBox.value.trim()) return;
            var raw = srcBox.value;
            var isHtml = /<html|<body|<div[\s>]|<p[\s>]/i.test(raw);
            var parsed = isHtml ? cleanExtractedNovelHtml(raw) : stripNovelSiteBoilerplateText(raw);
            var cleaned = (parsed.title ? (parsed.title + '\n\n') : '') + (parsed.text || raw);
            srcBox.value = cleaned.replace(/\n{3,}/g, '\n\n').trim();
            window.updateCharCount();
            window.saveWorkspaceDraft();
            window.showToast('WuxiaSpot / FanMTL ကြော်ငြာများနှင့် မလိုအပ်သော လိုင်းလွတ်များကို သန့်စင်ပြီးပါပြီ');
        };

        window.formatMyanmarTypography = function(textareaId) {
            var el = document.getElementById(textareaId);
            if (!el || !el.value.trim()) return;
            var mmDigits = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'];
            var formatted = el.value
                .replace(/[0-9]/g, function(d) { return mmDigits[parseInt(d, 10)]; })
                .replace(/,\s*/g, '၊ ')
                .replace(/\s+([၊။])/g, '$1')
                .replace(/\n{3,}/g, '\n\n')
                .trim();
            el.value = formatted;
            if (textareaId === 'translatedText') {
                window.updateCharCount();
                window.saveWorkspaceDraft();
            }
            window.showToast('မြန်မာဂဏန်း (၀-၉) နှင့် ပုဒ်ဖြတ်ပုဒ်ရပ် (၊ ။) ညှိပြီးပါပြီ');
        };

        window.toggleHomeReplaceBar = function() {
            var bar = document.getElementById('homeReplaceBar');
            if (!bar) return;
            if (bar.classList.contains('hidden')) {
                bar.classList.remove('hidden');
                bar.classList.add('flex');
            } else {
                bar.classList.add('hidden');
                bar.classList.remove('flex');
            }
        };

        window.runFindReplace = function(targetTextareaId, findInputId, replaceInputId) {
            var area = document.getElementById(targetTextareaId);
            var findVal = document.getElementById(findInputId).value;
            var repVal = document.getElementById(replaceInputId).value;
            if (!area || !findVal) {
                window.showToast('ရှာဖွေမည့် စာသားကို ရိုက်ထည့်ပါ');
                return;
            }
            var parts = area.value.split(findVal);
            var count = parts.length - 1;
            if (count <= 0) {
                window.showToast('"' + findVal + '" စာသားကို မတွေ့ရှိပါ');
                return;
            }
            area.value = parts.join(repVal);
            if (targetTextareaId === 'translatedText') {
                window.updateCharCount();
                window.saveWorkspaceDraft();
            }
            window.showToast('စုစုပေါင်း (' + count + ') နေရာ အစားထိုးပြင်ဆင်ပြီးပါပြီ');
        };

        window.copyText = function(textareaId, successMsg) {
            var el = document.getElementById(textareaId);
            if (!el || !el.value.trim()) {
                window.showToast('Copy ကူးရန် စာသားမရှိသေးပါ');
                return;
            }
            copyStringToClipboard(el.value, successMsg || 'Copy ကူးပြီးပါပြီ');
        };

        function copyStringToClipboard(str, msg) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(str).then(function() {
                    window.showToast(msg);
                }).catch(function() {
                    fallbackCopyText(str, msg);
                });
            } else {
                fallbackCopyText(str, msg);
            }
        }

        function fallbackCopyText(str, msg) {
            var temp = document.createElement('textarea');
            temp.value = str;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
            window.showToast(msg);
        }

        window.clearText = function(textareaId) {
            var el = document.getElementById(textareaId);
            if (!el) return;
            el.value = '';
            window.updateCharCount();
            window.saveWorkspaceDraft();
        };

        window.changeFontSize = function(delta) {
            currentFontSize = Math.min(26, Math.max(12, currentFontSize + delta));
            safeSetItem('nf_font_size', String(currentFontSize));
            var outBox = document.getElementById('translatedText');
            var modalBox = document.getElementById('modalChapterContentTextarea');
            if (outBox) outBox.style.fontSize = currentFontSize + 'px';
            if (modalBox) modalBox.style.fontSize = currentFontSize + 'px';
            window.showToast('စာလုံးအရွယ်အစား: ' + currentFontSize + 'px');
        };

        window.updateCharCount = function() {
            var src = document.getElementById('sourceText');
            var out = document.getElementById('translatedText');
            var srcBadge = document.getElementById('sourceCount');
            var outBadge = document.getElementById('outputCount');

            if (src && srcBadge) {
                var sTxt = src.value;
                var sParas = sTxt.trim() ? sTxt.trim().split(/\n+/).length : 0;
                srcBadge.textContent = sTxt.length.toLocaleString() + ' စာလုံး • ' + sParas + ' ပိုဒ်';
            }
            if (out && outBadge) {
                var oTxt = out.value;
                var oParas = oTxt.trim() ? oTxt.trim().split(/\n+/).length : 0;
                outBadge.textContent = oTxt.length.toLocaleString() + ' စာလုံး • ' + oParas + ' ပိုဒ်';
            }
        };

        window.saveWorkspaceDraft = function() {
            var url = document.getElementById('novelUrl') ? document.getElementById('novelUrl').value : '';
            var src = document.getElementById('sourceText') ? document.getElementById('sourceText').value : '';
            var out = document.getElementById('translatedText') ? document.getElementById('translatedText').value : '';
            safeSetItem('nf_draft_url', url);
            safeSetItem('nf_draft_source', src);
            safeSetItem('nf_draft_output', out);
        };

        // ================= NAVIGATION, THEME, BACKGROUND & PROFILE =================
        window.switchTab = function(tabName) {
            var views = ['home', 'search', 'library', 'history', 'profile'];
            views.forEach(function(v) {
                var viewEl = document.getElementById('view' + v.charAt(0).toUpperCase() + v.slice(1));
                var pillEl = document.getElementById('navPill_' + v);
                var lblEl = document.getElementById('navLabel_' + v);

                if (viewEl) {
                    if (v === tabName) {
                        viewEl.classList.remove('hidden');
                        viewEl.classList.add('flex');
                    } else {
                        viewEl.classList.add('hidden');
                        viewEl.classList.remove('flex');
                    }
                }
                if (pillEl) pillEl.className = (v === tabName) ? 'nav-pill-active' : 'nav-pill-inactive';
                if (lblEl) lblEl.className = 'text-[12px] ' + ((v === tabName) ? 'nav-label-active' : 'nav-label-inactive');
            });

            if (tabName === 'library') window.renderLibraryCards();
            if (tabName === 'history') window.renderHistoryList();
            if (tabName === 'search') window.renderSearchResults();
            if (tabName === 'profile') {
                window.updateProfileStats();
                window.populateWordExportDropdowns();
            }
        };

        window.toggleModal = function(modalId) {
            var el = document.getElementById(modalId);
            if (!el) return;
            if (el.classList.contains('hidden')) {
                el.classList.remove('hidden');
                el.classList.add('flex');
                if (modalId === 'apiModal') window.loadApiSettingsIntoModal();
            } else {
                el.classList.add('hidden');
                el.classList.remove('flex');
            }
        };

        window.askConfirmModal = function(message, onConfirm) {
            pendingConfirmCallback = onConfirm;
            var msgEl = document.getElementById('confirmModalMessage');
            if (msgEl) msgEl.textContent = message;
            var modal = document.getElementById('confirmActionModal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        };

        window.closeConfirmModal = function() {
            pendingConfirmCallback = null;
            var modal = document.getElementById('confirmActionModal');
            if (modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        };

        window.toggleTheme = function() {
            var html = document.documentElement;
            var isDark = html.classList.toggle('dark');
            safeSetItem('nf_theme', isDark ? 'dark' : 'light');
            updateThemeIcons(isDark);
            window.updateBgOpacity(safeGetItem('nf_bg_opacity', '92'));
        };

        function updateThemeIcons(isDark) {
            var sun = document.getElementById('sunIcon');
            var moon = document.getElementById('moonIcon');
            if (sun && moon) {
                if (isDark) { sun.classList.add('hidden'); moon.classList.remove('hidden'); }
                else { moon.classList.add('hidden'); sun.classList.remove('hidden'); }
            }
        }

        window.handleBgUpload = function(event) {
            var file = event.target.files && event.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function(e) {
                var dataUrl = e.target.result;
                document.body.style.backgroundImage = 'url("' + dataUrl + '")';
                safeSetItem('nf_bg_image', dataUrl);
                idbSaveKey('nf_bg_image', dataUrl);
                window.showToast('နောက်ခံပုံ ပြောင်းလဲပြီးပါပြီ');
            };
            reader.readAsDataURL(file);
        };

        window.applyBgUrl = function() {
            var url = document.getElementById('bgUrlInput').value.trim();
            if (!url) return;
            document.body.style.backgroundImage = 'url("' + url + '")';
            safeSetItem('nf_bg_image', url);
            idbSaveKey('nf_bg_image', url);
            window.showToast('နောက်ခံပုံ Link ထည့်သွင်းပြီးပါပြီ');
        };

        window.updateBgOpacity = function(val) {
            var num = parseInt(val, 10) || 92;
            safeSetItem('nf_bg_opacity', String(num));
            var lbl = document.getElementById('opacityValueLabel');
            if (lbl) lbl.textContent = num + '%';
            var isDark = document.documentElement.classList.contains('dark');
            var alpha = (num / 100).toFixed(2);
            document.documentElement.style.setProperty(
                '--bg-overlay',
                isDark ? ('rgba(10, 12, 16, ' + alpha + ')') : ('rgba(248, 250, 252, ' + alpha + ')')
            );
        };

        window.removeBackground = function() {
            document.body.style.backgroundImage = '';
            safeRemoveItem('nf_bg_image');
            idbSaveKey('nf_bg_image', '');
            window.showToast('နောက်ခံပုံ ဖြုတ်လိုက်ပါပြီ');
        };

        window.toggleProfileEditBox = function() {
            var box = document.getElementById('profileEditBox');
            if (!box) return;
            if (box.classList.contains('hidden')) {
                box.classList.remove('hidden');
                box.classList.add('flex');
                document.getElementById('translatorNameInput').value = safeGetItem('nf_translator_name', 'MM Xianxia & Wunzinn Translator');
                document.getElementById('translatorBioInput').value = safeGetItem('nf_translator_bio', 'ဝါရင့် သိုင်းနှင့် ကျင့်စဉ်ဝတ္ထု ဘာသာပြန်ဆရာ');
            } else {
                box.classList.add('hidden');
                box.classList.remove('flex');
            }
        };

        window.saveTranslatorProfile = function() {
            var name = document.getElementById('translatorNameInput').value.trim() || 'MM Xianxia & Wunzinn Translator';
            var bio = document.getElementById('translatorBioInput').value.trim() || 'ဝါရင့် သိုင်းနှင့် ကျင့်စဉ်ဝတ္ထု ဘာသာပြန်ဆရာ';
            safeSetItem('nf_translator_name', name);
            safeSetItem('nf_translator_bio', bio);
            document.getElementById('profileDisplayName').textContent = name;
            document.getElementById('profileDisplayBio').textContent = bio;
            window.toggleProfileEditBox();
            window.showToast('ကလောင်အမည်နှင့် မိတ်ဆက် သိမ်းဆည်းပြီးပါပြီ');
        };

        window.updateProfileStats = function() {
            var novels = getLibraryNovels();
            var totalChapters = 0;
            var totalWords = 0;
            novels.forEach(function(n) {
                var chs = n.chapters || [];
                totalChapters += chs.length;
                chs.forEach(function(c) {
                    totalWords += (c.content ? c.content.length : 0);
                });
            });
            var nEl = document.getElementById('statNovelsCount');
            var cEl = document.getElementById('statChaptersCount');
            var wEl = document.getElementById('statTotalWordsCount');
            if (nEl) nEl.textContent = novels.length.toLocaleString();
            if (cEl) cEl.textContent = totalChapters.toLocaleString();
            if (wEl) wEl.textContent = totalWords.toLocaleString();
        };

        function setStatusBar(visible, text, showCancel) {
            var bar = document.getElementById('statusBar');
            var txtEl = document.getElementById('statusText');
            var cancelBtn = document.getElementById('cancelTaskBtn');
            if (!bar) return;
            if (visible) {
                bar.classList.remove('hidden');
                if (txtEl && text) txtEl.textContent = text;
                if (cancelBtn) {
                    if (showCancel) cancelBtn.classList.remove('hidden');
                    else cancelBtn.classList.add('hidden');
                }
            } else {
                bar.classList.add('hidden');
            }
        }

        window.showToast = function(message) {
            var toast = document.getElementById('toast');
            var msgEl = document.getElementById('toastMsg');
            if (!toast || !msgEl) return;
            msgEl.textContent = message;
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(function() {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-96px)';
            }, 3400);
        };

        function escapeHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function formatTimeAgo(ts) {
            if (!ts) return '';
            var diff = Math.max(1, Math.floor((Date.now() - ts) / 1000));
            if (diff < 60) return diff + ' စက္ကန့်အကြာ';
            if (diff < 3600) return Math.floor(diff / 60) + ' မိနစ်အကြာ';
            if (diff < 86400) return Math.floor(diff / 3600) + ' နာရီအကြာ';
            return Math.floor(diff / 86400) + ' ရက်အကြာ';
        }

        // ================= KEYBOARD SHORTCUTS & INITIALIZATION =================
        document.addEventListener('keydown', function(e) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                window.translateNovelStream();
            } else if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
                e.preventDefault();
                var readerModal = document.getElementById('chapterEditorModal');
                if (readerModal && !readerModal.classList.contains('hidden')) {
                    window.saveEditedChapter();
                } else {
                    window.openSaveChapterModal();
                }
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                var readerModal = document.getElementById('chapterEditorModal');
                var area = document.getElementById('modalChapterContentTextarea');
                if (readerModal && !readerModal.classList.contains('hidden') && area && area.readOnly) {
                    window.navigateModalChapter(e.key === 'ArrowRight' ? 'next' : 'prev');
                }
            }
        });

        document.addEventListener('DOMContentLoaded', function() {
            var confirmBtn = document.getElementById('confirmModalYesBtn');
            if (confirmBtn) {
                confirmBtn.onclick = function() {
                    var cb = pendingConfirmCallback;
                    window.closeConfirmModal();
                    if (typeof cb === 'function') cb();
                };
            }

            var savedTheme = safeGetItem('nf_theme', 'dark');
            if (savedTheme === 'light') {
                document.documentElement.classList.remove('dark');
                updateThemeIcons(false);
            } else {
                document.documentElement.classList.add('dark');
                updateThemeIcons(true);
            }

            var savedOpacity = safeGetItem('nf_bg_opacity', '92');
            var slider = document.getElementById('bgOpacitySlider');
            if (slider) slider.value = savedOpacity;
            window.updateBgOpacity(savedOpacity);

            var savedBg = safeGetItem('nf_bg_image', '');
            if (savedBg) document.body.style.backgroundImage = 'url("' + savedBg + '")';

            var savedFontSize = parseInt(safeGetItem('nf_font_size', '16'), 10);
            if (savedFontSize) {
                currentFontSize = savedFontSize;
                var outBox = document.getElementById('translatedText');
                if (outBox) outBox.style.fontSize = currentFontSize + 'px';
            }

            document.getElementById('profileDisplayName').textContent = safeGetItem('nf_translator_name', 'MM Xianxia & Wunzinn Translator');
            document.getElementById('profileDisplayBio').textContent = safeGetItem('nf_translator_bio', 'ဝါရင့် သိုင်းနှင့် ကျင့်စဉ်ဝတ္ထု ဘာသာပြန်ဆရာ');

            var usePrev = safeGetItem('nf_use_prev_context', '1');
            var prevChk = document.getElementById('usePrevContextCheckbox');
            if (prevChk) prevChk.checked = (usePrev === '1');

            var dUrl = safeGetItem('nf_draft_url', '');
            var dSrc = safeGetItem('nf_draft_source', '');
            var dOut = safeGetItem('nf_draft_output', '');
            if (dUrl && document.getElementById('novelUrl')) document.getElementById('novelUrl').value = dUrl;
            if (dSrc && document.getElementById('sourceText')) document.getElementById('sourceText').value = dSrc;
            if (dOut && document.getElementById('translatedText')) document.getElementById('translatedText').value = dOut;

            loadNoteProfilesStore();
            window.syncNoteProfileDropdowns();
            window.updateNoteStatsAndCards();
            updateApiKeyBadges();
            updateCustomProxyBadge();
            window.updateCharCount();
            window.renderExtractedVaultList();
            window.renderLibraryCards();
            window.renderHistoryList();
            window.updateProfileStats();
            window.populateWordExportDropdowns();

            // Sync large datasets from IndexedDB if available
            idbLoadKey('nf_sql_library_novels', function(val) {
                if (Array.isArray(val) && val.length > 0) {
                    cachedLibraryNovels = val;
                    window.renderLibraryCards();
                    window.renderHistoryList();
                    window.updateProfileStats();
                    window.populateWordExportDropdowns();
                }
            });
            idbLoadKey('nf_extracted_vault_150', function(val) {
                if (Array.isArray(val) && val.length > 0) {
                    cachedExtractedVault = sortExtractedVaultAscending(val);
                    window.renderExtractedVaultList();
                }
            });
            idbLoadKey('nf_note_profiles_v2', function(val) {
                if (val && val.global) {
                    noteProfilesStore = val;
                    window.syncNoteProfileDropdowns();
                    window.updateNoteStatsAndCards();
                }
            });
            idbLoadKey('nf_glossary_ignore_list', function(val) {
                if (Array.isArray(val) && val.length > 0) {
                    cachedGlossaryIgnoreList = val;
                    window.renderIgnoreListUI();
                }
            });
            idbLoadKey('nf_custom_root_rules_v1', function(val) {
                if (Array.isArray(val) && val.length > 0) {
                    cachedCustomRootRules = val;
                    window.renderCustomRootRulesUI();
                }
            });
            idbLoadKey('nf_bg_image', function(val) {
                if (val && !document.body.style.backgroundImage) {
                    document.body.style.backgroundImage = 'url("' + val + '")';
                }
            });
        });
