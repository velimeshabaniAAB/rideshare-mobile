-- Java 12: te dhenat e provave. Ekzekutohet ne Neon SQL Editor.
-- Struktura nuk ndryshon: pranimi atomik eshte ne src/lib/kerkesat.ts.

-- Udhetari i dyte fiktiv per garen e vendit te fundit (nuk eshte llogari reale).
INSERT INTO profilet (github_id, emri, roli)
VALUES ('900000001', 'Besa (fiktive)', 'udhetar')
ON CONFLICT (github_id) DO NOTHING;

-- Fillo nga e para: pa kerkesa dhe njoftime per udhetimet 10 dhe 12.
DELETE FROM njoftimet WHERE kerkesa_id IN (SELECT id FROM kerkesat WHERE udhetim_id IN ('10', '12'));
DELETE FROM kerkesat WHERE udhetim_id IN ('10', '12');

-- Rasti 1: udhetimi 10 me 2 vende (udhetari dergon kerkesen nga aplikacioni).
UPDATE udhetimet SET vende = 2 WHERE id = '10';

-- Rasti 3: udhetimi 12 me 1 vend. SHOFERI_ID = ID GitHub e shoferit nga /panel.
INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende, shofer_id)
VALUES ('12', 'Pejë', 'AAB', '07:30', 'Te stacioni', 1, 'SHOFERI_ID')
ON CONFLICT (id) DO UPDATE SET vende = 1;
INSERT INTO kerkesat (udhetim_id, udhetar_id) VALUES ('12', '900000001');

-- Per rendin e kundert te Rastit 3, ekzekuto vetem keto tri rreshta:
-- DELETE FROM njoftimet WHERE kerkesa_id IN (SELECT id FROM kerkesat WHERE udhetim_id = '12');
-- UPDATE kerkesat SET statusi = 'ne_pritje' WHERE udhetim_id = '12';
-- UPDATE udhetimet SET vende = 1 WHERE id = '12';

SELECT u.id, u.vende, k.id AS kerkesa_id, k.statusi, p.emri
FROM udhetimet u LEFT JOIN kerkesat k ON k.udhetim_id = u.id
LEFT JOIN profilet p ON p.github_id = k.udhetar_id
WHERE u.id IN ('10', '12') ORDER BY u.id, k.id;
