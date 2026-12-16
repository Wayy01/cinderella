UPDATE services
SET name = 'Taglio',
    description = 'Che sia un taglio netto o solo una spuntata, daremo forma a ogni tua esigenza.'
WHERE slug = 'taglio-su-misura';
--> statement-breakpoint
UPDATE services
SET name = 'Oxygen Hair Spa',
    description = 'Trattamento ossigenante su misura per riequilibrare la cute secca, grassa o con forfora. Purifica con delicatezza, lenisce e ridona respiro e vitalità alle radici.'
WHERE slug = 'rituale-cute';
--> statement-breakpoint
UPDATE services
SET name = 'FILL — Philip Martin’s',
    description = 'Trattamento rimpolpante a base di attivi botanici che ridona materia, corpo ed elasticità alla fibra. I capelli ritrovano subito pienezza, forza e una morbidezza setosa dalle radici alle punte.'
WHERE slug = 'ricostruzione-profonda';
--> statement-breakpoint
UPDATE services
SET description = replace(description, 'senza appesantire il capello', 'senza stressare il capello')
WHERE slug = 'gloss-e-tonalizzanti';
--> statement-breakpoint
UPDATE services
SET description = replace(description, ', mai uguale a un altro.', '.')
WHERE slug = 'color-contouring';
--> statement-breakpoint
UPDATE service_categories
SET description = 'Rituali botanici Philip Martin’s: benessere puro per la cute, luce e morbidezza per le lunghezze.'
WHERE slug = 'trattamenti';
--> statement-breakpoint
INSERT INTO services (category_id, slug, name, description, duration_min, sort)
SELECT id, 'radiance-blonde', 'Radiance Blonde',
       'Sfumature impercettibili per un biondo pieno, luminoso e senza stacchi di ricrescita.', 300, 4
FROM service_categories WHERE slug = 'colore'
ON CONFLICT (slug) DO NOTHING;
