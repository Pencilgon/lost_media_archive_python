from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import SessionLocal
from .models import MediaCollection, MediaEntry, RecoveryAttempt, User
from .security import hash_password


def seed_database():
    db: Session = SessionLocal()

    try:
        # Prevent duplicate seed data
        existing = db.scalar(
            select(MediaCollection.id).limit(1)
        )

        if existing is not None:
            print("Database already contains data. Skipping seeding.")
            return

        # 1. Create demo user
        demo_user = User(
            username="demo_user",
            hashed_password=hash_password("demo_password123"),
        )

        db.add(demo_user)
        db.flush()

        # 2. Create collections
        collections = [
            MediaCollection(
                name="Lost Films",
                description="Movies and film productions that are missing or incomplete.",
            ),
            MediaCollection(
                name="Gaming Archive",
                description="Lost video games, prototypes, and unreleased titles.",
            ),
            MediaCollection(
                name="Music Archive",
                description="Missing recordings, albums, and unreleased music.",
            ),
            MediaCollection(
                name="Digital History",
                description="Lost videos, websites, and other digital media.",
            ),
        ]

        db.add_all(collections)
        db.flush()

        # 3. Create media entries
        media_entries = [
            MediaEntry(
                title="The Mountain Eagle",
                media_type="movie",
                release_year=1926,
                recovery_status="lost",
                description="A silent film directed by Alfred Hitchcock. No known complete copy has been located.",
                source_url="https://www.imdb.com/",
                collection_id=collections[0].id,
            ),
            MediaEntry(
                title="London After Midnight",
                media_type="movie",
                release_year=1927,
                recovery_status="lost",
                description="A silent horror film starring Lon Chaney. The original film is considered lost.",
                collection_id=collections[0].id,
            ),
            MediaEntry(
                title="The Day the Clown Cried",
                media_type="movie",
                release_year=1972,
                recovery_status="partially_recovered",
                description="An unreleased Jerry Lewis film. Some footage and production material have survived.",
                collection_id=collections[0].id,
            ),
            MediaEntry(
                title="Sonic X-treme",
                media_type="game",
                release_year=1996,
                recovery_status="partially_recovered",
                description="An unreleased Sega Saturn game. Development material and prototypes have surfaced.",
                collection_id=collections[1].id,
            ),
            MediaEntry(
                title="Dinosaur Planet",
                media_type="game",
                release_year=2000,
                recovery_status="found",
                description="An unreleased Nintendo 64 game prototype that was discovered and preserved.",
                collection_id=collections[1].id,
            ),
            MediaEntry(
                title="Silent Hills P.T.",
                media_type="game",
                release_year=2014,
                recovery_status="partially_recovered",
                description="A playable teaser that was removed from digital distribution. Copies have been preserved.",
                collection_id=collections[1].id,
            ),
            MediaEntry(
                title="The Beach Boys - Smile Sessions",
                media_type="music",
                release_year=1967,
                recovery_status="found",
                description="An unfinished album project whose recordings were eventually compiled and officially released.",
                collection_id=collections[2].id,
            ),
            MediaEntry(
                title="The Black Room",
                media_type="music",
                release_year=2000,
                recovery_status="lost",
                description="A fictional example of an unreleased music project awaiting archival investigation.",
                collection_id=collections[2].id,
            ),
            MediaEntry(
                title="Old Internet Flash Animations",
                media_type="video",
                release_year=2005,
                recovery_status="lost",
                description="A collection of early internet animations whose original hosting pages are no longer available.",
                collection_id=collections[3].id,
            ),
            MediaEntry(
                title="GeoCities Personal Websites",
                media_type="other",
                release_year=1998,
                recovery_status="partially_recovered",
                description="Personal websites from the GeoCities era. Some pages have been preserved through web archives.",
                source_url="https://web.archive.org/",
                collection_id=collections[3].id,
            ),
        ]

        db.add_all(media_entries)
        db.flush()

        # 4. Create recovery attempts
        attempts = [
            RecoveryAttempt(
                media_id=media_entries[0].id,
                user_id=demo_user.id,
                outcome="failed",
                notes="Checked several film archives. No complete copy was located.",
            ),
            RecoveryAttempt(
                media_id=media_entries[1].id,
                user_id=demo_user.id,
                outcome="failed",
                notes="Searched private collections and historical film databases.",
            ),
            RecoveryAttempt(
                media_id=media_entries[2].id,
                user_id=demo_user.id,
                outcome="partial",
                notes="Previously missing production footage was located.",
            ),
            RecoveryAttempt(
                media_id=media_entries[3].id,
                user_id=demo_user.id,
                outcome="partial",
                notes="Located development documents but no complete playable build.",
            ),
            RecoveryAttempt(
                media_id=media_entries[4].id,
                user_id=demo_user.id,
                outcome="success",
                notes="A prototype build was discovered and preserved.",
            ),
            RecoveryAttempt(
                media_id=media_entries[5].id,
                user_id=demo_user.id,
                outcome="partial",
                notes="A playable copy was preserved by the community.",
            ),
            RecoveryAttempt(
                media_id=media_entries[7].id,
                user_id=demo_user.id,
                outcome="failed",
                notes="Searching for original studio recordings and production notes.",
            ),
            RecoveryAttempt(
                media_id=media_entries[8].id,
                user_id=demo_user.id,
                outcome="failed",
                notes="Searching archived websites and old hosting backups.",
            ),
            RecoveryAttempt(
                media_id=media_entries[9].id,
                user_id=demo_user.id,
                outcome="partial",
                notes="Several original pages were recovered through web archives.",
            ),
        ]

        db.add_all(attempts)

        db.commit()

        print("Database successfully populated!")
        print(f"Demo user: {demo_user.username}")
        print("Demo password: demo_password123")
        print(f"Collections: {len(collections)}")
        print(f"Media entries: {len(media_entries)}")
        print(f"Recovery attempts: {len(attempts)}")

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()