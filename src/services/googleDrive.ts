const FAVORITES_FILE_NAME = 'virboard_favorites.json';

export async function findFavoritesFileId(accessToken: string): Promise<string | null> {
  const query = encodeURIComponent(`name='${FAVORITES_FILE_NAME}'`);
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    throw new Error(`즐겨찾기 파일 조회 실패 (${response.status})`);
  }

  const data = await response.json();
  return data.files && data.files.length > 0 ? data.files[0].id : null;
}

export async function readFavorites(fileId: string, accessToken: string): Promise<string[]> {
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    throw new Error(`즐겨찾기 파일 읽기 실패 (${response.status})`);
  }

  return await response.json();
}

export async function saveFavorites(
  accessToken: string,
  favoritesData: string[],
  existingFileId: string | null
): Promise<string | null> {
  let fileId = existingFileId;

  if (!fileId) {
    const metaRes = await fetch('https://www.googleapis.com/drive/v3/files', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: FAVORITES_FILE_NAME,
        parents: ['appDataFolder'],
      }),
    });

    if (!metaRes.ok) throw new Error('메타데이터 생성 실패');
    const metaData = await metaRes.json();
    fileId = metaData.id;
  }

  if (fileId) {
    const uploadRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(favoritesData),
      }
    );

    if (!uploadRes.ok) throw new Error('파일 데이터 업로드 실패');
  }

  return fileId;
}
