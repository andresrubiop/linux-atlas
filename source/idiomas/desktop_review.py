"""Only publish desktops reviewed for this exact system, version and edition."""
import base64
import hashlib

def filter_desktops(root, reviews, editions, gallery, photos):
    approved = {tuple(key): proof for *key, proof in reviews}
    assert len(approved) == len(reviews), 'Duplicate desktop review'
    local, exhibits = {}, set()
    for row in editions:
        key = row['system'], row['release'], row['edition']
        proof = approved.pop(key, None)
        image = row.pop('image', None)
        external = row.pop('external', None)
        if not proof:
            continue
        assert row['type'] == 'desktop', key
        if external:
            assert not image and proof == external, key
            row['external'] = external
            continue
        assert image, key
        if image.startswith('gallery:'):
            name = image[8:]
            exhibits.add(name)
            content = base64.b64decode(gallery[name][0][3].split(',')[1])
        else:
            local[image] = photos[image]
            content = (root / photos[image]['file']).read_bytes()
        assert hashlib.sha256(content).hexdigest() == proof, ('Review changed desktop', key)
        row['image'] = image
    assert not approved, ('Orphaned reviews', approved.keys())
    assert exhibits == gallery.keys() and all(len(v) == 1 for v in gallery.values())
    return local
